import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
// interface RouteContext {
//     params: {
//         id: string;
//     };
// }

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const userId = (await params).id

    const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('users_id', userId)
    .single()

    if (error) {
        return NextResponse.json({ message: "User not found in database."}, { status: 400 })
    }

    return NextResponse.json(data)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const userId = (await params).id;

    try {

        const { first_name, last_name, joined_at, email, phone_number, date_of_birth, sex, role, ships_assigned } = await request.json();

        // if (!first_name ||
        //     !last_name ||
        //     !email ||
        //     !phone_number ||
        //     !date_of_birth ||
        //     !sex ||
        //     // !ship_assigned ||  
        //     !role
        // ) {
        //     return NextResponse.json({ error: "Required fields are still missing."}, { status: 400 } );
        // }

        const { data, error } = await supabase
        .from('employees')
        .update({ first_name, last_name, joined_at, email, phone_number, date_of_birth, sex, role, ships_assigned })
        .eq('users_id', userId)
        .select()

        if (error) {
            return NextResponse.json({ error: error.message });
        }

        if (!data) {
            return NextResponse.json({ error: `Employee with ID ${userId} is not found.`}, { status: 404 })
        }

        return NextResponse.json(data);

    } catch (e) {
        console.log(e);
        return NextResponse.json({ message: "Invalid JSON Body"}, { status: 400 })
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const userId = (await params).id;
    const supabase = await createClient();
    const { error } = await supabase
    .from('employees')
    .delete()
    .eq('users_id', userId)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return new NextResponse(null, { status: 204 }) // 204 usually means No Content return
}