#!/usr/bin/env bash
set -e

echo "Building mdview .deb package..."

# Clean and create directories
rm -rf deb
mkdir -p deb/DEBIAN
mkdir -p deb/usr/bin deb/usr/lib/mdview/node_modules

# Create control file
cat > deb/DEBIAN/control << 'EOF'
Package: mdview
Version: 1.0.0
Architecture: amd64
Maintainer: oleg <oleg@example.com>
Depends: libwebkit2gtk-4.1-0 | libwebkit2gtk-4.0-0, libgtk-3-0
Priority: optional
Section: utils
Description: Simple and fast Markdown Viewer with native GUI
 mdview is a minimalist Markdown viewer built with Bun that uses
 native webview for rendering. It features syntax highlighting and
 fast performance.
EOF

# Build native addon
echo "Building native addon..."
bun run build-native

# Build binary
echo "Compiling mdview binary..."
bun build --compile index.ts --outfile build/mdview --external webview-nodejs

# Copy files to deb structure
echo "Copying files to package..."
cp build/mdview deb/usr/bin/mdview
cp -r node_modules/webview-nodejs deb/usr/lib/mdview/node_modules/
chmod +x deb/usr/bin/mdview

# Build deb package
echo "Creating .deb package..."
dpkg-deb --build deb mdview_1.0.0_amd64.deb

echo ""
echo "✓ Package created: mdview_1.0.0_amd64.deb"
ls -lh mdview_1.0.0_amd64.deb
