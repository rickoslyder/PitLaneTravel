const path = require("path")

const buildEslintCommand = filenames => {
  const files = filenames
    .map(file => path.relative(process.cwd(), file))
    .map(file => `"${file}"`)
    .join(" ")

  return `eslint --fix ${files}`
}

module.exports = {
  "{app,lib,db,components,context,types}/**/*.{ts,tsx}": [
    buildEslintCommand,
    "prettier --write --cache"
  ]
}
