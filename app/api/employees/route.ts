import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    const supabase = await createClient();
    const { data: employees, error } = await supabase.from('employees').select('*');

    if (error) {
        return NextResponse.json({ error: "Failed to fetch data." }, { status: 400 })
    }
    return NextResponse.json(employees)
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    try {
        const { first_name, last_name, email, phone_number, date_of_birth, sex, ships_assigned, role } = await request.json();
        // const body = await request.json();
        // console.log("Received body", body);
        
        if (!first_name ||
            !last_name ||
            !email ||
            !phone_number ||
            !date_of_birth ||
            !sex ||
            !ships_assigned ||  
            !role
        ) {
            return NextResponse.json({ message: "Required fields are still missing."}, { status: 400 } );
        }

        const { data, error } = await supabase
        .from('employees')
        .insert([{ first_name, last_name, email, phone_number, date_of_birth, sex, ships_assigned, role }])
        .select()
        // .single()

        if (error) {
            return NextResponse.json({ message: "Database error, employee failed to be created."}, { status: 500 });
        }

        return NextResponse.json(data, { status: 201 })
    } catch (error) {
        console.log(error);
        return NextResponse.json({ message: "Invalid JSON Body" }, { status: 400 });
    }
}