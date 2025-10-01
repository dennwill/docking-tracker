import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: subtasks_template, error } = await supabase.from('subtasks_template').select('*');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }
    return NextResponse.json(subtasks_template)
}
