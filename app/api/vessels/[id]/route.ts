import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
// interface RouteContext {
//     params: {
//         id: string;
//     };
// }

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const imo = (await params).id;

    const { data, error } = await supabase
    .from('vessels')
    .select('*')
    .eq('IMO', imo)
    .single()

    if (error) {
        return NextResponse.json({ message: "User not found in database."}, { status: 400 })
    }

    return NextResponse.json(data)
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const imo = (await params).id;

    try {

        const { vessel_name, call_sign, flag_state, os_id, fleet } = await request.json();

        if (
            !vessel_name ||
            !call_sign ||
            !flag_state ||
            !os_id ||
            !fleet 
        ) {
            return NextResponse.json({ error: "Required fields are still missing."}, { status: 400 } );
        }

        const { data, error } = await supabase
        .from('vessels')
        .update({ vessel_name, call_sign, flag_state, os_id, fleet })
        .eq('IMO', imo)
        .select()

        if (error) {
            return NextResponse.json({ error: error.message });
        }

        if (!data) {
            return NextResponse.json({ error: `Employee with ID ${imo} is not found.`}, { status: 404 })
        }

        return NextResponse.json(data);

    } catch (e) {
        console.log(e);
        return NextResponse.json({ message: "Invalid JSON Body"}, { status: 400 })
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const imo = (await params).id;
    const supabase = await createClient();
    const { error } = await supabase
    .from('vessels')
    .delete()
    .eq('IMO', imo)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return new NextResponse(null, { status: 204 }) // 204 usually means No Content return
}