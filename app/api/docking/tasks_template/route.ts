import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: employees, error } = await supabase.from('tasks_template').select('*');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }
    return NextResponse.json(employees)
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    try {
        const { category_id, task_name } = await request.json();
        // const body = await request.json();
        // console.log("Received body", body);
        
        if (!category_id ||
            !task_name
        ) {
            return NextResponse.json({ message: "Required fields are still missing."}, { status: 400 } );
        }

        const { data, error } = await supabase
        .from('tasks_template')
        .insert([{ category_id, task_name }])
        .select()
        // .single()

        if (error) {
            console.log(error);
            return NextResponse.json({ message: "Database error, employee failed to be created."}, { status: 500 });
        }

        return NextResponse.json(data, { status: 201 })
    } catch (error) {
        console.log(error);
        return NextResponse.json({ message: "Invalid JSON Body" }, { status: 400 });
    }
}