import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: status, error } = await supabase.from('status').select('*, vessels(vessel_name, fleet)');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }

    return NextResponse.json(status)
}

