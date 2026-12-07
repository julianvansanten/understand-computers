"""Runs every test_*.py next to the Python code shown in the visualizations."""
import pathlib
import resource
import sys
import unittest

# A runaway test (for example an endless loop that keeps growing a list) fails at 1 GB
# instead of filling all memory and swap.
resource.setrlimit(resource.RLIMIT_AS, (2**30, 2**30))

suite = unittest.TestSuite()
for test in sorted(pathlib.Path("src/lib/subjects").rglob("test_*.py")):
    # Each folder imports its own modules by name; keep folders from seeing each other's.
    sys.path.insert(0, str(test.parent))
    suite.addTests(unittest.defaultTestLoader.discover(str(test.parent), pattern=test.name))
    sys.path.pop(0)
result = unittest.TextTestRunner(verbosity=1).run(suite)
sys.exit(0 if result.wasSuccessful() else 1)
