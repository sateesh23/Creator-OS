/**
 * Run SQL migrations against Supabase using the service role key.
 * Usage: node scripts/run-migration.mjs <path-to-sql-file>
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ntqmbrjjkobewewgdnbw.supabase.co';
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!key) {
    console.error('❌ SUPABASE_SERVICE_ROLE_KEY is required');
    process.exit(1);
}

const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
});

const sqlFile = process.argv[2];
if (!sqlFile) {
    console.error('Usage: node scripts/run-migration.mjs <sql-file>');
    process.exit(1);
}

const sqlPath = resolve(sqlFile);
const sql = readFileSync(sqlPath, 'utf-8');

// Split by semicolons and run statements one at a time
// Filter out empty statements and comments-only blocks
const statements = sql
    .split(/;\s*\n/)
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.match(/^--.*$/m));

console.log(`📦 Running migration: ${sqlFile}`);
console.log(`   ${statements.length} statements found\n`);

let success = 0;
let failed = 0;

for (const stmt of statements) {
    const preview = stmt.slice(0, 80).replace(/\n/g, ' ');
    try {
        const { error } = await supabase.rpc('exec_sql', { query: stmt + ';' });
        if (error) {
            // Try via raw SQL if rpc doesn't exist
            throw error;
        }
        console.log(`  ✅ ${preview}...`);
        success++;
    } catch (err) {
        console.log(`  ⚠️  ${preview}... (${err.message || 'error'})`);
        failed++;
    }
}

console.log(`\n✅ Done: ${success} succeeded, ${failed} had issues`);
