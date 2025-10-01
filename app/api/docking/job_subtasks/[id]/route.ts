import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// interface RouteContext {
//     params: {
//         id: string
//     }
// }

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const jobSubtaskId = (await params).id;

    const { data, error } = await supabase
    .from('job_subtasks')
    .select('*')
    .eq('job_subtask_id', jobSubtaskId)
    .single()

    if (error) {
        return NextResponse.json({ message: "Docking jobs not found in database."}, { status: 400 })
    }

    return NextResponse.json(data)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const jobSubtaskId = (await params).id;

    try {

        const { pDates, rDates, progress, notes, status } = await request.json();

        const { data, error } = await supabase
        .from('job_subtasks')
        .update({ pDates, rDates, progress, notes, status })
        .eq('job_subtask_id', jobSubtaskId)
        .select()

        if (error) {
            return NextResponse.json({ error: error.message });
        }

        if (!data) {
            return NextResponse.json({ error: `Employee with ID ${jobSubtaskId} is not found.`}, { status: 404 })
        }

        return NextResponse.json(data);

    } catch (e) {
        console.log(e);
        return NextResponse.json({ message: "Invalid JSON Body"}, { status: 400 })
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const jobSubtaskId = (await params).id;
    const supabase = await createClient();
    
    const { error } = await supabase
    .from('job_subtasks')
    .delete()
    .eq('job_subtask_id', jobSubtaskId)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return new NextResponse(null, { status: 204 }) // 204 usually means No Content return
}