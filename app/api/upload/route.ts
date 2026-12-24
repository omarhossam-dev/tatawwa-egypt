import { NextResponse } from "next/server";
import { imagekit } from "@/app/lib/imagekit";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = String(formData.get("folder") || "tatawwa/profiles");
    
    if (!file) {
      return NextResponse.json({ error: "لم يتم اختيار صورة" }, { status: 400 }); // why 400? Bad Request
    }

    // Convert File to Buffer so ImageKit can upload it
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await imagekit.upload({
      file: buffer,
      fileName: `${Date.now()}-${file.name}`,
      folder,
    })

    return NextResponse.json({ url: uploaded.url });
  } catch (err) {
    console.error("ImageKit upload error:", err)
    return NextResponse.json({ error: "فشل رفع الصورة" }, {status: 500}) // why 500? Internal Server Error
  }
}