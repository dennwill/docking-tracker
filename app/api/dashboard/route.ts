import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: status, error } = await supabase.from('status').select('*, vessels(vessel_name)');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }

    return NextResponse.json(status)
}

// export async function POST(request: NextRequest) {
//     const supabase = await createClient();
    
//     try {
//         const { IMO, type, reason, shipyard, est_start_date, est_completion_date, os_id } = await request.json();

//     if (
//         !IMO ||
//         !type ||
//         !reason ||
//         !shipyard ||
//         !est_start_date ||
//         !est_completion_date ||
//         !os_id
//     ) {
//         return NextResponse.json({ error: "Required fields are still missing."} , { status: 400 } )
//     }

//     const { data: docking_jobs, error } = await supabase
//     .from('docking_jobs')
//     .insert([{ IMO, type, reason, shipyard, est_start_date, est_completion_date, os_id }])
//     .select()

//     if (error) {
//         return NextResponse.json({ error: "Database error, failed to initiate docking." }, { status: 500 })
//     }

//     return NextResponse.json(docking_jobs)

//     } catch (err) {
//         return NextResponse.json({ error: "Invalid JSON Body" }, { status: 400 });
//     }
// }

