import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: vessels, error } = await supabase.from('vessels').select('*');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }
    return NextResponse.json(vessels)
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    try {
        const { IMO, vessel_name, call_sign, flag_state, os_id, fleet, MMSI } = await request.json();
        // const body = await request.json();
        // console.log("Received body", body);
        
        if (!IMO ||
            !vessel_name ||
            !call_sign ||
            !flag_state ||
            !os_id ||
            !fleet ||
            !MMSI
        ) {
            return NextResponse.json({ error: "Required fields are still missing."}, { status: 400 } );
        }

        const { data, error } = await supabase
        .from('vessels')
        .insert([{ IMO, vessel_name, call_sign, flag_state, os_id, fleet, MMSI }])
        .select()
        // .single()

        if (error) {
            return NextResponse.json({ error: "Database error, vessel failed to be created."}, { status: 500 });
        }

        return NextResponse.json(data, { status: 201 })
    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Invalid JSON Body" }, { status: 400 });
    }
}