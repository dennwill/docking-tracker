import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
    
    const jobIdparam = request.nextUrl.searchParams.get('job_id')

    if (!jobIdparam) {
        return NextResponse.json({ message: "Missing required 'job_id' qeury parameters."}, { status: 400 })
    }

    const jobId = parseInt(jobIdparam, 10)

    if (isNaN(jobId)) {
        return NextResponse.json({ message: "Invalid 'job_id' provided. Must be a number." }, { status: 400 });
    }
    const supabase = await createClient();
    const { data: job_subtasks, error } = await supabase.from('job_subtasks').select('*')
    .eq('job_id', jobId)
    ;

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }
    return NextResponse.json(job_subtasks)
}

// POST handler to create a new job_subtask
export async function POST(request: NextRequest) {
    const supabase = await createClient();

    try {
        const body = await request.json();
        
        // Destructure the expected fields from the request body
        const { job_id, subtask_template_id } = body;

        // Validate that required fields are present
        if (!job_id || !subtask_template_id) {
            return NextResponse.json({ error: "Missing required fields: job_id and subtask_template_id are required." }, { status: 400 });
        }

        // Create the new record in the database with default values
        const { data, error } = await supabase
            .from('job_subtasks')
            .insert({
                job_id: job_id,
                subtask_template_id: subtask_template_id,
                status: 'Not Started',
                progress: 0,
                // Ensure your database schema allows nulls for these or set defaults
                pDates: { start: null, end: null }, 
                rDates: { start: null, end: null },
                notes: "",
            })
            .select() // Important: .select() returns the newly created record
            .single(); // We expect only one record to be created

        if (error) {
            console.error("Supabase error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // Return the newly created subtask object to the frontend
        return NextResponse.json(data, { status: 201 });

    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Invalid JSON Body" }, { status: 400 });
    }
}