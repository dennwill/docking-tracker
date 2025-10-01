import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: job_subtasks, error } = await supabase.from('job_subtasks').select('*');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }
    return NextResponse.json(job_subtasks)
}
