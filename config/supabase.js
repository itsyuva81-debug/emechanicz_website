require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);


// FUNCTION TO CHECK DB CONNECTION
async function checkSupabaseDbConnection() {
    const { error } = await supabase.from('emechanicz').select('id').limit(1);
    if (error) {
        console.log(`[🔴] Supabase Not Connected`);
        console.log(error.message)
    } else {
        console.log(`[🟢] Supabbase Connected`);
    }
}

module.exports = { supabase, checkSupabaseDbConnection };