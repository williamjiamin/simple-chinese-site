import os
import subprocess
import sys

import pytest

from tools.chinese_site_guard import __main__ as cli


def render(tmp_path, phrases, target, disabled=True):
    source = tmp_path / "test.html"
    source.write_bytes(b"source")
    return subprocess.run(
        [sys.executable, "-m", "tools.chinese_site_guard", "render", str(source),
         "--phrases", str(phrases), "--output", str(target), "--force"],
        env=dict(os.environ, CHINESE_SITE_GUARD_DISABLED=str(int(disabled))), capture_output=True,
    )


@pytest.mark.parametrize("kind", ["same", "hardlink", "absent"])
def test_disabled_cannot_replace_phrases(tmp_path, kind):
    source = target = tmp_path / "dataset"
    if kind != "absent":
        source.write_bytes(b"retain me")
    if kind == "hardlink":
        target = tmp_path / "other"
        os.link(source, target)
    proc = render(tmp_path, source, target)
    assert proc.returncode == 2 and b"must differ" in proc.stderr
    if kind != "absent":
        assert target.read_bytes() == source.read_bytes() == b"retain me"
    else:
        assert not target.exists()


def test_concurrent_create_wins(tmp_path, monkeypatch):
    destination = tmp_path / "new"
    real_link = os.link

    def compete(stage, name):
        destination.write_bytes(b"someone else")
        return real_link(stage, name)

    monkeypatch.setattr(cli.os, "link", compete)
    with pytest.raises(FileExistsError):
        cli.write_output(destination, b"mine")
    assert destination.read_bytes() == b"someone else"
    assert list(tmp_path.iterdir()) == [destination]


def test_bounded_reader(tmp_path):
    data = tmp_path / "input"
    data.write_bytes(b"abc")
    assert cli._read_bounded(data, 3, "HTML") == b"abc"
    with pytest.raises(ValueError, match="HTML exceeds"):
        cli._read_bounded(data, 2, "HTML")


def test_large_phrase_file_fails_before_schema(tmp_path):
    phrases = tmp_path / "oversize"
    with phrases.open("wb") as f:
        f.truncate(cli.MAX_DATA_BYTES + 1)
    target = tmp_path / "output"
    proc = render(tmp_path, phrases, target, disabled=False)
    assert proc.returncode == 2 and b"phrase file exceeds" in proc.stderr
    assert not target.exists()


def test_html_limit_precedes_phrase_io(tmp_path):
    source = tmp_path / "big"
    with source.open("wb") as f:
        f.truncate(cli.MAX_SOURCE_BYTES + 1)
    proc = subprocess.run(
        [sys.executable, "-m", "tools.chinese_site_guard", "render", str(source),
         "--phrases", str(tmp_path / "missing"), "--output", str(tmp_path / "no")],
        env=dict(os.environ, CHINESE_SITE_GUARD_DISABLED="0"), capture_output=True,
    )
    assert proc.returncode == 2 and b"HTML input exceeds" in proc.stderr
    assert not (tmp_path / "no").exists()
