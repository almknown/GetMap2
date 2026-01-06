
/**
 * Phase 5: Crowdsourcing Backend
 * 
 * Handles photo uploads and processing via Gemini Vision.
 */

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Pool } from 'pg';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const lat = formData.get("lat");
    const lng = formData.get("lng");
    const userId = formData.get("userId");

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    // 1. Upload to Storage (Pseudo-code)
    // const publicUrl = await uploadToS3(file);
    const publicUrl = "https://example.com/placeholder-image-url.jpg";

    // 2. Process with Gemini Vision
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const prompt = `
      Analyze this image of a parking sign. 
      Extract the following rules in JSON format:
      - restrictions: array of { type: "no_parking" | "time_limit", start: "HH:MM", end: "HH:MM", days: [] }
      - is_paid: boolean
      - max_duration: number (minutes)
    `;

    // Convert file to base64 for Gemini (if strictly text-based input) or use File API
    // To properly handle File with Gemini, we usually need to convert to Part object (inline data).
    // const bytes = await file.arrayBuffer();
    // const buffer = Buffer.from(bytes);
    // const imagePart = { inlineData: { data: buffer.toString('base64'), mimeType: file.type } };
    
    // For now mocking the response as per instructions (which commented out the actual call)
    // const result = await model.generateContent([prompt, imagePart]);
    // const response = await result.response;
    // const analysis = response.text();
    
    const mockAnalysis = {
        restrictions: [{ type: "no_parking", start: "07:00", end: "09:00", days: ["Mon", "Fri"] }],
        is_paid: false
    };

    // 3. Save to Database
    const insertQuery = `
      INSERT INTO crowd_reports (user_id, latitude, longitude, photo_url, ai_analysis_json)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `;
    
    const dbRes = await pool.query(insertQuery, [userId, lat, lng, publicUrl, JSON.stringify(mockAnalysis)]);

    return NextResponse.json({ success: true, reportId: dbRes.rows[0].id });

  } catch (error) {
    console.error("Error processing report:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
