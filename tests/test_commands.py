"""The app's commands, called the way the frontend calls them, without a window."""

from pywui.testing import invoke


def test_greet(commands):
    assert invoke(commands, "greet", {"name": "Ada"}).startswith("Hello, Ada!")
