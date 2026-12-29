"""Fixtures of `pywui.testing`: run the tests with `uv run pywui test`."""

import pytest
from my_app import commands as app_commands

pytest_plugins = ["pywui.testing"]  # `app_handle` (a stand-in) and `e2e_run`


@pytest.fixture
def commands():
    """The app's commands, called without a window by `pywui.testing.invoke`."""
    return app_commands
