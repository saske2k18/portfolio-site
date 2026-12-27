"""Create the mobile title cuts from the bundled OFL fonts.

Run from the root using Python with fonttools and brotli installed.
Neither Python nor font generation is needed during a site build.
"""
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


def cut(family, weight):
    folder = Path("public/fonts")
    with TTFont(folder / f"{family}.woff2", recalcTimestamp=False) as source:
        instance = instantiateVariableFont(source, {"wght": weight})
        assert "fvar" not in instance
        assert set(source.getBestCmap()) == set(instance.getBestCmap())
        instance.save(folder / f"{family}-{weight}.woff2")


if __name__ == "__main__":
    cut("literata", 420)
    cut("unbounded", 450)
    cut("unbounded", 580)
    cut("unbounded", 690)
