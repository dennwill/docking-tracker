import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// interface RouteContext {
//     params: {
//         id: string
//     }
// }

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const jobId = (await params).id;

    const { data, error } = await supabase
    .from('docking_jobs')
    .select('*, vessels(IMO, vessel_name), employees(users_id)')
    .eq('job_id', jobId)
    .single()

    if (error) {
        return NextResponse.json({ message: "Docking jobs not found in database."}, { status: 400 })
    }

    return NextResponse.json(data)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const jobId = (await params).id;

    try {

        const { IMO, type, reason, shipyard, est_start_date, est_completion_date, os_id } = await request.json();

        const { data, error } = await supabase
        .from('docking_jobs')
        .update({ IMO, type, reason, shipyard, est_start_date, est_completion_date, os_id })
        .eq('job_id', jobId)
        .select()

        if (error) {
            return NextResponse.json({ error: error.message });
        }

        if (!data) {
            return NextResponse.json({ error: `Docking Job with ID ${jobId} is not found.`}, { status: 404 })
        }

        return NextResponse.json(data);

    } catch (e) {
        console.log(e);
        return NextResponse.json({ message: "Invalid JSON Body"}, { status: 400 })
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const jobId = (await params).id;
    const supabase = await createClient();
    const { error } = await supabase
    .from('docking_jobs')
    .delete()
    .eq('job_id', jobId)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return new NextResponse(null, { status: 204 }) // 204 usually means No Content return
}