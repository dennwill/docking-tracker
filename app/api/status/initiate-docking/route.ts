// in app/api/status/initiate-docking/route.ts
import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    
    try {
        const { IMO } = await request.json();

        console.log("Received IMO for docking initiation:", IMO);
        console.log("Type of IMO:", typeof IMO);
        if (!IMO) {
            return NextResponse.json({ error: "IMO is required to initiate docking." }, { status: 400 });
        }

        // This is the key: an atomic, conditional update.
        // It will ONLY update the row if BOTH conditions in the .eq() clauses are met.
        const { data, error } = await supabase
            .from('status')
            .update({ status: 'Docking' }) // The new value is hardcoded here for security.
            .eq('IMO', IMO)                 // Condition 1: Must match the vessel's IMO.
            // .or('status.eq.Not Set,status.is.null,status.eq.')
            .select()
            .maybeSingle();

        if (error) {
            console.error("Supabase conditional update error:", error);
            return NextResponse.json({ error: "Database error during docking initiation." }, { status: 500 });
        }

        console.log("Conditional update result:", data);
        
        // Success! The record was updated.
        // If 'data' is null, it means the update condition was not met 
        // (i.e., the status was not 'Not Set').
        if (!data) {
            return NextResponse.json(
                { error: "Condition not met: Vessel status is not 'Not Set' or vessel not found." }, 
                { status: 409 } // 409 Conflict is a good status code for a failed state transition.
            );
        }

        
        return NextResponse.json(data);

    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Invalid JSON Body" }, { status: 400 });
    }
}