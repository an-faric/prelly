"""Reproduce the 100 solution sets from local, pinned data distributions.

Python >= 3.11 with sqlite3.deserialize. Supply a directory containing the
three wheels documented in docs/SCIENTIFIC_SOURCES.md. No network or imports
from those distributions are needed. Never rewrite the expected results.
"""
import argparse
import hashlib
import itertools
import json
import math
from pathlib import Path
import re
import sqlite3
import zipfile


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("directory", type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
reference = json.loads((root / "tests/unit/reference.json").read_text())
digests = {
    "periodictable-2.1.0": "e9155d2bf5ac10050abeff2f99096d4f04312c0c8a6bb432e28744367c5064b3",
    "mendeleev-1.4.0": "37377a78585c4cb25ca44e24d992be33955f469c5316710c99185f37470e41c5",
    "molmass-2026.11.1": "f16ba27aea36bb7b9ace10b8d77847946e8b4c9a6a0622c80de9a95bb517ac77",
}


def data(package, path):
    archive = args.directory / f"{package}-py3-none-any.whl"
    if hashlib.sha256(archive.read_bytes()).hexdigest() != digests[package]:
        raise ValueError(f"Unexpected distribution: {package}")
    with zipfile.ZipFile(archive) as wheel:
        return wheel.read(path)


db = sqlite3.connect(":memory:")
db.deserialize(data("mendeleev-1.4.0", "mendeleev/elements.db"))
core = data("periodictable-2.1.0", "periodictable/core.py").decode()
mol = data("molmass-2026.11.1", "molmass/molmass.py").decode()
symbols = {int(z): s for z, s in re.findall(
    r"^\s*(\d+):\s*\('[A-Za-z]+',\s*'([A-Z][a-z]?)'", core, re.M
)}
if len(symbols) != 118 or symbols != dict(db.execute("SELECT atomic_number, symbol FROM elements")):
    raise ValueError("Atomic numbers and symbols disagree")
positions = [
    [s, p, None if 57 <= z <= 71 or 89 <= z <= 103 else g]
    for z, s, p, g in db.execute("SELECT atomic_number, symbol, period, group_id FROM elements ORDER BY 1")
]
if positions != reference["positions"]:
    raise ValueError("Table coordinates disagree")


def formula(*expressions, common=False):
    sets = [set(re.findall("[A-Z][a-z]?", expr)) for expr in expressions]
    names = set.intersection(*sets) if common else set.union(*sets)
    return sorted(z for z, name in symbols.items() if name in names)


def residues(key):
    section = mol.split(key + ": dict")[1].split("}")[0]
    return formula(*re.findall("'([A-Z][A-Z0-9]+)'", section))


def query(condition):
    return [z for z, in db.execute("SELECT DISTINCT atomic_number FROM " + condition + " ORDER BY 1")]


def prop(condition):
    return query("elements WHERE " + condition)


def origin(patterns):
    return prop(" OR ".join(f"name_origin LIKE '%{part}%'" for part in patterns.split()))


def phase(condition):
    return query("phasetransitions WHERE " + condition)


def neutral(condition):
    return query("ionizationenergies WHERE ion_charge=0 AND atomic_number<=36 AND " + condition)


def numbers(predicate):
    return sorted(z for z in symbols if predicate(z))


def prime(z):
    return z > 1 and all(z % i for i in range(2, math.isqrt(z) + 1))


# One entry per logical question, in ID order.
answers = [
    prop("length(symbol)=1"), formula("NaHCO3", "CaCO3"), prop("period=3"), prop("group_id=17"),
    phase("atomic_number<=36 AND boiling_point<298.15"), numbers(lambda z: 20 < z <= 30),
    neutral("atomic_number>=19 AND ground_configuration LIKE '%.4s'"),
    neutral("atomic_number<=20 AND ionization_energy>14"),
    query("ionizationenergies i WHERE ion_charge=0 AND (atomic_number BETWEEN 4 AND 10 "
          "OR atomic_number BETWEEN 12 AND 18) AND ionization_energy < (SELECT ionization_energy "
          "FROM ionizationenergies j WHERE j.atomic_number=i.atomic_number-1 AND j.ion_charge=0)"),
    origin("Ytterby"),
    # 11–20
    residues("DEOXYNUCLEOTIDES"), residues("AMINOACIDS"), prop("group_id=18"),
    prop("group_id=1 AND atomic_number>1"), prop("group_id=2"),
    phase("atomic_number<=80 AND melting_point<298.15 AND boiling_point>298.15 AND NOT coalesce(is_transition,0)"),
    prop("period=2"),
    prop("period=4 AND electronic_configuration LIKE '%3d%' AND electronic_configuration NOT LIKE '%3d10%'"),
    prop("name_origin LIKE '%planet Uranus%' OR name_origin LIKE '%planet Neptune%' OR name_origin LIKE '%planet Pluto%'"),
    formula("NaCl", "H2O"),
    # 21–30
    numbers(lambda z: 10 <= z <= 30 and z % 2), numbers(lambda z: z % 10 == 0), numbers(lambda z: z < 7),
    prop("period=6 AND group_id>=13"), prop("group_id=14"), prop("group_id=11 AND period BETWEEN 4 AND 6"),
    numbers(lambda z: 57 <= z <= 71), numbers(lambda z: z > 100), formula("C55H72MgN4O5"), prop("symbol LIKE 'C%'"),
    # 31–40
    formula("C6H12O6"), formula("CaSO4", "H2O"), formula("LiCoO2"), formula("Fe2O3", "SiO2", "Al2O3"),
    formula("C8H10N4O2"), formula("CuSO4"), formula("C2H6O", "C2H4O2", common=True),
    formula("NH4NO3", "CO(NH2)2", common=True), formula("(NH4)3PO4"), formula("K4[Fe(CN)6]"),
    # 41–50
    prop("period=4"), prop("period=5"), prop("period=1"), prop("group_id=16"), prop("group_id=15"),
    prop("group_id=13"), numbers(lambda z: 89 <= z <= 103), prop("group_id=8"), prop("group_id=12"),
    prop("group_id BETWEEN 4 AND 12 AND period=6"),
    # 51–60
    *[prop(f"symbol LIKE '{pattern}'") for pattern in ("%a", "S%", "P%", "%r")],
    numbers(lambda z: z < 10), numbers(lambda z: z <= 20 and z % 2 == 0),
    numbers(lambda z: z < 8 and prime(z)), numbers(lambda z: 46 <= z <= 54),
    numbers(lambda z: math.log2(z).is_integer()), numbers(lambda z: math.isqrt(z) ** 2 == z),
    # 61–70
    origin("continent"), origin("Poland (Germany) Japan"), origin("(sun) (moon)"), origin("asteroid"),
    origin("Niobe Tantalus"), origin("Einstein Pierre Fermi Nobel Mendeleyev Rutherford Bohr"),
    phase("atomic_number<=20 AND boiling_point<30"),
    phase("atomic_number<=20 AND boiling_point BETWEEN 70 AND 100"),
    phase("atomic_number<=36 AND boiling_point<298.15 AND atomic_number NOT IN (2,10,18,36)"),
    phase("atomic_number BETWEEN 21 AND 30 AND melting_point>1700"),
    # 71–82
    *[neutral(f"ground_configuration LIKE '%{ending}'") for ending in ("s", "p5", "p2", "p3")],
    prop("period=4 AND electronic_configuration LIKE '%3d10%'"),
    neutral("ground_level='1S0'"), neutral("ground_level LIKE '2S%'"), neutral("ionization_energy < 7"),
    neutral("ionization_energy BETWEEN 7 AND 8"), neutral("ionization_energy > 11"),
    neutral("ionization_energy BETWEEN 9 AND 12"), neutral("ground_configuration LIKE '%3d5%'"),
    # 83–90
    numbers(lambda z: 17 <= z - 2 <= 28), numbers(lambda z: z - 10 in (1, 2, 3)),
    numbers(lambda z: 10 - z in (1, 2, 3)),
    numbers(lambda z: 11 <= z <= 18 and z in [a+b for a, b in itertools.combinations([3,5,7,11], 2)]),
    prop("period=6 AND group_id BETWEEN 4 AND 11"),
    numbers(lambda z: z < 30 and math.sqrt(8*z+1).is_integer()),
    numbers(lambda z: z < 100 and math.log2(z+1).is_integer()), numbers(lambda z: prime(z) and len(symbols[z]) == 1),
    # 91–100
    formula("H2O", "NH3"), formula("Fe3O4", "MgCO3"), prop("symbol LIKE 'H%'"), numbers(lambda z: z <= 15),
    formula("NaCl", "KNO3", "H2SO4", "CO2"), prop("group_id IN (1,2) AND atomic_number>1"),
    numbers(lambda z: 78 <= z <= 86), prop("symbol LIKE '%e'"), prop("period BETWEEN 4 AND 6 AND group_id BETWEEN 10 AND 12"),
    numbers(lambda z: z % 3 == 0 and z % 5 == 0),
]
for i, (actual, expected) in enumerate(zip(answers, reference["answers"], strict=True), 1):
    if actual != expected:
        raise ValueError(f"Q{i} differs: {actual} vs {expected}")
print(f"{len(positions)} positions, {len(answers)} solution sets, {sum(map(len, answers))} valid pairs.")
