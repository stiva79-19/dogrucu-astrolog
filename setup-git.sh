#!/bin/bash
set -e

cd ~/Desktop/dogrucu-astrolog

echo "🔧 Bozuk .git klasoru temizleniyor..."
rm -rf .git

echo "📦 Git repo olusturuluyor..."
git init
git branch -m main

echo "📝 Dosyalar ekleniyor..."
git add -A

echo "✅ Commit yapiliyor..."
git commit -m "feat: Dogrucu Astrolog - sarkastik burc yorumu uygulamasi"

echo ""
echo "🚀 GitHub'a push ediliyor..."

# gh CLI var mi kontrol et
if command -v gh &> /dev/null; then
  echo "gh CLI bulundu, repo olusturuluyor..."
  gh repo create stiva79-19/dogrucu-astrolog --public --source=. --remote=origin --push
else
  echo ""
  echo "⚠️  gh CLI bulunamadi."
  echo ""
  echo "GitHub'da manuel repo olusturman gerekiyor:"
  echo "  1. https://github.com/new adresine git"
  echo "  2. Repository name: dogrucu-astrolog"
  echo "  3. Public sec, baska bir sey ekleme"
  echo "  4. 'Create repository' tikla"
  echo "  5. Sonra su komutlari calistir:"
  echo ""
  echo "  git remote add origin https://github.com/stiva79-19/dogrucu-astrolog.git"
  echo "  git push -u origin main"
fi

echo ""
echo "✨ Bitti! Script dosyasi siliniyor..."
rm -f ~/Desktop/dogrucu-astrolog/setup-git.sh
