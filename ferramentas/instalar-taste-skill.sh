#!/usr/bin/env bash
# Instala a Taste Skill (Leonxlnx/taste-skill) em ~/.claude/skills, na versão conferida.
# Fica fora do repo porque tem ~120 MB de imagens de referência.
set -euo pipefail
D=$(mktemp -d)
git clone -q https://github.com/Leonxlnx/taste-skill "$D"
git -C "$D" checkout -q bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb
mkdir -p ~/.claude/skills
rm -rf ~/.claude/skills/design-taste-frontend ~/.claude/skills/taste-copywriting
cp -r "$D/skills/taste-skill" ~/.claude/skills/design-taste-frontend
cp -r "$D/skills/taste-copywriting" ~/.claude/skills/taste-copywriting
rm -rf "$D"
echo "Taste Skill instalada."
