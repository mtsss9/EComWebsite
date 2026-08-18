// Reads .env and generates assets/js/supabase-config.js from supabase-config.template.js.
// No npm dependencies -- hand-rolled .env parser, plain Node.js `fs`/`path` only.
var fs = require('fs');
var path = require('path');

var rootDir = path.join(__dirname, '..');
var envPath = path.join(rootDir, '.env');
var templatePath = path.join(rootDir, 'assets', 'js', 'supabase-config.template.js');
var outputPath = path.join(rootDir, 'assets', 'js', 'supabase-config.js');

function parseEnv(content) {
  var result = {};
  content.split('\n').forEach(function (line) {
    line = line.trim();
    if (!line || line.indexOf('#') === 0) {
      return;
    }
    var idx = line.indexOf('=');
    if (idx === -1) {
      return;
    }
    var key = line.slice(0, idx).trim();
    var value = line.slice(idx + 1).trim();
    result[key] = value;
  });
  return result;
}

if (!fs.existsSync(envPath)) {
  console.error('.env not found. Copy .env.example to .env and fill in your Supabase values first.');
  process.exit(1);
}

var env = parseEnv(fs.readFileSync(envPath, 'utf8'));
var template = fs.readFileSync(templatePath, 'utf8');

var output = template
  .replace('__SUPABASE_URL__', env.SUPABASE_URL || '')
  .replace('__SUPABASE_ANON_KEY__', env.SUPABASE_ANON_KEY || '');

fs.writeFileSync(outputPath, output);
console.log('Wrote ' + outputPath);
