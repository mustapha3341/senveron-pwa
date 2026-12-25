#!/bin/sh
# Downloads the Figma icons and logo. Links expire 7 days after 25 Dec 2026.
set -e
mkdir -p public/figma
B=https://www.figma.com/api/mcp/asset/f34c9396-9ef7-4a85-b4e6-810f4d00f7d7
for p in logo:30b413d4343ccafe.png bell:80ffa1c6cb97b0b6.svg wave:626e75099f4f7ec7.svg calendar:6f05d757cc99f2f8.svg chevron:a9db9b18ce8ff550.svg bolt:845d018e86b4c79f.svg line:08b961ba56fac7d9.svg energy:9f9d21716ef7111f.svg power:bb443a4924a4e774.svg current:1a38b465aae2e68f.svg voltage:aa0facc79f3e3756.svg antenna:101963ab959ce78b.svg home:47ef6e9460f19980.svg devices:93d6e76a253727e2.svg alerts:7abcd2dd769ecd97.svg history:389954720c68a7d4.svg me:0626aa482a5f3498.svg plus:5b347bea5419c00a.svg; do
  n=${p%%:*}; f=${p#*:}
  curl -fsSL "$B/$f" -o "public/figma/$n.${f##*.}"
done
curl -fsSL https://www.figma.com/api/mcp/asset/1378ed16-5c1a-4459-b42c-704533098a40/e5501028b0495448.svg -o public/figma/eye.svg
for p in back:ed2064a51ec032aa dots:483da8108c494601 chart:5519b658107bc646 schedule:4accdbb63cc8469b next:4fc1715c29dfb129; do curl -fsSL "https://www.figma.com/api/mcp/asset/d8672386-9b3e-4e78-9573-f008d3f941be/${p#*:}.svg" -o "public/figma/${p%:*}.svg"; done
echo "Assets saved to public/figma"
