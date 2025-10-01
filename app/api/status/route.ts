import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    // Correctly fetches from the 'status' table
    const { data: status, error } = await supabase.from('status').select('*');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch status data." }, { status: 400 })
    }
    return NextResponse.json(status)
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    try {
        // Destructure all possible fields from the body
        const { IMO, status, reason, target_date } = await request.json();
        
        // The only field that must exist is the IMO
        if (!IMO) {
            return NextResponse.json({ error: "IMO is required to create a status record."}, { status: 400 } );
        }

        const { data, error } = await supabase
        .from('status') // CORRECTED: Changed table from 'employees' to 'status'
        .insert([{ IMO, status, reason, target_date }])
        .select()
        .single() // Expecting a single object back, not an array

        if (error) {
            console.error("Supabase status creation error:", error);
            return NextResponse.json({ error: "Database error: vessel status failed to be created."}, { status: 500 });
        }

        return NextResponse.json(data, { status: 201 })
    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Invalid JSON Body" }, { status: 400 });
    }
}

export async function PATCH(request: NextRequest) {
    const supabase = await createClient();
    try {
        const { IMO, status, reason, target_date } = await request.json();

        if (!IMO) {
            return NextResponse.json({ error: "IMO is required to update a status record." }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('status')
            .update({ status, reason, target_date })
            .eq('IMO', IMO)
            .select()
            .single();

        if (error) {
            console.error("Supabase status update error:", error);
            return NextResponse.json({ error: "Database error: vessel status failed to be updated." }, { status: 500 });
        }

        return NextResponse.json(data, { status: 200 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Invalid JSON Body" }, { status: 400 });
    }
}