# mdview

A simple and fast Markdown Viewer built with Bun and native GUI window.

## Important Note About Native Dependencies

**Solution:** Using the `--external webview-nodejs` flag during compilation allows Bun to properly handle native modules. The compiled binary searches for modules in the node_modules directory next to itself or in system directories.

Therefore:
- The compiled binary `build/mdview` (~96MB) works when node_modules is present
- **Deb package** - recommended installation method, installs native addon to `/usr/lib/mdview/`
- Native addon `libwebview.node` (~172KB) - the only file that needs to be copied with the binary

## Building and Installing from Source

### Environment Setup

#### Linux (Ubuntu/Debian)

```bash
# Install Bun (if not already installed)
curl -fsSL https://bun.sh/install | bash

# Install system dependencies for building
sudo apt-get update
sudo apt-get install libwebkit2gtk-4.1-dev libgtk-3-dev cmake build-essential dpkg-dev

# If webkit2gtk-4.1 is unavailable, try webkit2gtk-4.0
sudo apt-get install libwebkit2gtk-4.0-dev libgtk-3-dev cmake build-essential dpkg-dev
```

#### Linux (Fedora/RHEL)

```bash
sudo dnf install webkit2gtk4.1-devel gtk3-devel cmake gcc-c++ dpkg-devel

# Or for older systems
sudo dnf install webkit2gtk-devel gtk3-devel cmake gcc-c++ dpkg-devel
```

#### Linux (Arch)

```bash
sudo pacman -S webkit2gtk-4.1 gtk3 cmake base-devel dpkg

# Or for older systems
sudo pacman -S webkit2gtk gtk3 cmake base-devel dpkg
```

### Step-by-Step Build Process

#### 1. Clone and Install Dependencies

```bash
# Navigate to project directory
cd mdview

# Install NPM dependencies
bun install
```

#### 2. Build Native Addon

```bash
# Automatic detection and build for your webkit2gtk version
bun run build-native
```

This script automatically:
- Checks for webkit2gtk-4.1 or webkit2gtk-4.0
- Configures CMakeLists.txt with the correct version
- Compiles the native addon libwebview.node

#### 3. Compile Binary

```bash
# Create executable file
bun build --compile index.ts --outfile build/mdview --external webview-nodejs
```

You will get a `build/mdview` file (~95MB).

#### 4. Verify Build

```bash
# Check binary exists
ls -lh build/mdview

# Check binary
file build/mdview

# Check native addon
ls -lh node_modules/libwebview-nodejs/build/Release/libwebview.node
```

#### 5. Test Run

```bash
# Create a test markdown file
cat > test.md << 'EOF'
# Test Markdown

Hello from mdview!

## Code Example

\`\`\`javascript
console.log("It works!");
\`\`\`
EOF

# Run mdview (opens window)
./build/mdview test.md
```

### Creating .deb Package

#### Automatic Build

```bash
# Full deb package build (includes steps 2 and 3)
./build-deb.sh
```

This script:
- Cleans previous builds
- Builds native addon
- Compiles binary
- Copies files to package structure
- Creates mdview_1.0.0_amd64.deb

#### Manual .deb Package Build

If you want to build a .deb package manually, step by step:

**Step 1: Environment Preparation**

```bash
# Ensure all dependencies are installed
sudo apt-get update
sudo apt-get install dpkg-dev fakeroot
```

**Step 2: Build Components**

```bash
# Build native addon
bun run build-native

# Compile binary
bun build --compile index.ts --outfile build/mdview --external webview-nodejs
```

**Step 3: Create Package Structure**

```bash
# Clean previous builds
rm -rf deb

# Create package directories
mkdir -p deb/DEBIAN
mkdir -p deb/usr/bin
mkdir -p deb/usr/lib/mdview/node_modules
```

**Step 4: Copy Files**

```bash
# Copy binary
cp build/mdview deb/usr/bin/mdview

# Copy webview-nodejs package
cp -r node_modules/webview-nodejs deb/usr/lib/mdview/node_modules/

# Set executable permissions
chmod +x deb/usr/bin/mdview
```

**Step 5: Create Control File**

```bash
cat > deb/DEBIAN/control << 'EOF'
Package: mdview
Version: 1.0.0
Architecture: amd64
Maintainer: Your Name <your.email@example.com>
Depends: libwebkit2gtk-4.1-0 | libwebkit2gtk-4.0-0, libgtk-3-0
Priority: optional
Section: utils
Description: Simple and fast Markdown Viewer with native GUI
 mdview is a minimalist Markdown viewer built with Bun that uses
 native webview for rendering. It features syntax highlighting and
 fast performance.
EOF
```

**Step 6: Set Owner Permissions (optional for rootless build)**

```bash
# If you're not root, set correct permissions
sudo chown -R root:root deb
```

**Step 7: Build Package**

```bash
# Create .deb package
dpkg-deb --build deb mdview_1.0.0_amd64.deb

# Check package
dpkg -I mdview_1.0.0_amd64.deb
dpkg -c mdview_1.0.0_amd64.deb | head -10

# Check size
ls -lh mdview_1.0.0_amd64.deb
```

**Step 8: Verify Package Contents**

```bash
# View all files in package
dpkg -c mdview_1.0.0_amd64.deb

# Should contain:
# - ./usr/bin/mdview (binary)
# - ./usr/lib/mdview/node_modules/webview-nodejs/ (native addon package)
# - ./DEBIAN/control (metadata)
```

#### Installing .deb Package

```bash
# Install package
sudo dpkg -i mdview_1.0.0_amd64.deb

# Fix dependencies if needed
sudo apt-get install -f

# Verify installation
which mdview
mdview --help 2>&1 | head -5
```

#### Removing .deb Package

```bash
# Remove
sudo apt-get remove mdview

# Full removal with configs
sudo apt-get purge mdview
```

### Manual Installation (without .deb package)

After building the binary, you can install it manually. Important: you need the entire webview-nodejs package, not just the native addon:

```bash
# Create directories
sudo mkdir -p /usr/local/bin
sudo mkdir -p /usr/local/lib/mdview/node_modules

# Copy binary
sudo cp build/mdview /usr/local/bin/mdview
sudo chmod +x /usr/local/bin/mdview

# Copy entire webview-nodejs package
sudo cp -r node_modules/webview-nodejs /usr/local/lib/mdview/node_modules/

# Verify installation
which mdview
```

To remove:

```bash
sudo rm /usr/local/bin/mdview
sudo rm -rf /usr/local/lib/mdview
```

## Installation (Pre-built Packages)

Pre-built .deb packages will be available in [Releases](../../releases) after publication.

```bash
# Install pre-built package
sudo dpkg -i mdview_1.0.0_amd64.deb

# Fix dependencies if needed
sudo apt-get install -f
```

## Usage

### After Installing via .deb Package

```bash
mdview <file>
mdview README.md
```

### Using Compiled Binary

**Important:** The compiled binary `build/mdview` is not completely self-contained due to native Node.js modules.

#### Option 1: Run from Project Directory

```bash
# From project directory (where node_modules exists)
./build/mdview README.md
```

#### Option 2: Copy to Separate Directory with node_modules

```bash
# Create directory
mkdir -p ~/mdview-release

# Copy binary
cp build/mdview ~/mdview-release/

# Copy native addon
mkdir -p ~/mdview-release/node_modules/libwebview-nodejs/build/Release
cp node_modules/libwebview-nodejs/build/Release/libwebview.node \
   ~/mdview-release/node_modules/libwebview-nodejs/build/Release/

# Use it
cd ~/mdview-release
./mdview README.md
```

#### Option 3: Install to System Directory (manually)

```bash
# Copy binary
sudo cp build/mdview /usr/local/bin/mdview
sudo chmod +x /usr/local/bin/mdview

# Create directory for native addon
sudo mkdir -p /usr/local/lib/mdview/node_modules

# Copy entire webview-nodejs package
sudo cp -r node_modules/webview-nodejs /usr/local/lib/mdview/node_modules/

# Use it
mdview README.md
```

**Recommendation:** Use deb package for reliable installation:
```bash
./build-deb.sh
sudo dpkg -i mdview_1.0.0_amd64.deb
sudo apt-get install -f
```

### Run via Bun (from sources)

```bash
bun run index.ts <file>
```

### Examples

```bash
mdview README.md
mdview documentation.md
bun run index.ts test.md
```

## Features

- **Fast Launch** - uses native webview via Node.js addon
- **Syntax Highlighting** - highlight.js with GitHub theme
- **Beautiful Rendering** - marked parser with GitHub-style
- **Cross-platform** - Linux, macOS, Windows
- **Simple Usage** - single command to view markdown files

## .deb Package Structure

The package contains only binaries, no scripts:

```
mdview_1.0.0_amd64.deb
├── usr/
│   ├── bin/
│   │   └── mdview          # Compiled binary (~95MB)
│   └── lib/
│       └── mdview/
│           └── node_modules/
│               └── webview-nodejs/  # Native addon package (~170KB)
└── DEBIAN/
    └── control             # Package metadata
```

## Dependencies

### Package Dependencies (.deb)

- **libwebkit2gtk-4.1-0** or **libwebkit2gtk-4.0-0**
- **libgtk-3-0**

### Build Dependencies

- Bun runtime
- cmake
- build-essential / gcc-c++
- libwebkit2gtk-4.1-dev / libwebkit2gtk-4.0-dev

### NPM Packages (build-time only)

- marked (Markdown parser)
- highlight.js (syntax highlighting)
- webview-nodejs (Node.js binding for webview)
- libwebview-nodejs (native addon)

### System Dependencies by Platform

- **Linux**: libwebkit2gtk-4.1 (or webkit2gtk-4.0 on older systems)
- **macOS**: WebKit (built into system)
- **Windows**: WebView2 (built into Windows 10+)

## Rebuild Native Addon Manually

If you have issues with webkit2gtk dependencies:

```bash
bun run build-native
```

The script automatically detects the available webkit2gtk version and rebuilds the library.

## Troubleshooting

### Error: libwebkit2gtk-4.0.so.37: cannot open shared object file

This means you have a newer version of webkit2gtk (4.1 instead of 4.0). The `build-native` script will automatically detect the correct version and rebuild the library.

### Build Errors

Ensure all dependencies are installed:
- Linux: `cmake`, `build-essential` (or `gcc-c++`), `libwebkit2gtk-4.1-dev`
- macOS: Xcode Command Line Tools

### Native Addon Not Found When Using Compiled Binary

If you get "Cannot find package 'webview-nodejs'" when running the compiled binary:

1. Make sure you're running from a directory with `node_modules/`
2. Or install via .deb package: `sudo dpkg -i mdview_1.0.0_amd64.deb`
3. Or copy the entire `node_modules/webview-nodejs` directory with the binary

## License

MIT
