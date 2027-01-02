# MY NEXT CHAPTER V.3 — starter project

A separate V.3 build. Keep the existing V.2 project and deployment unchanged.

## Included
- Four-step student flow: questionnaire, optional MBTI/Enneagram, 8,000-character story, M.4–M.6 plan
- Local draft persistence using localStorage
- Reflection result with Save as Image
- M.4–M.6 plan export to PDF
- 74 major / learning-format entries from the supplied 2570 document: 64 main majors, 2 trilingual formats, 8 bilingual formats
- Gemini serverless endpoint with JSON schema, retry for transient provider errors, and no story logging
- Local fallback reflection if `/api/reflect` is unavailable

## Deploy
1. Create a NEW GitHub repository or a NEW folder in the existing repository (do not overwrite V.2).
2. Upload this folder's contents.
3. Create a separate Vercel project for V.3; set Root Directory to this folder if nested.
4. Add `GEMINI_API_KEY` to Vercel Environment Variables (Production and Preview as needed). Never put the key in frontend code.
5. Optional: set `GEMINI_MODEL` to a model enabled for your Gemini API project. Default is `gemini-3.5-flash-lite`.
6. Deploy and test.

## Important before student use
- The 74 names are transcribed from the supplied 2570 document. Major descriptions, faculty mappings, and pathway details are deliberately not invented; currently the matching reasons are exploratory prompts, not verified curriculum statements.
- Confirm school policy, consent/notice, and provider data terms before sending student writing to an external AI service. Avoid identifiable or sensitive student information.
- localStorage is device/browser storage, not a secure account or cloud backup. Students using shared devices should clear their draft after use.
- The PDF export currently prioritizes the M.4–M.6 plan. Thai font embedding and full multi-page PDF layout need a follow-up implementation; if the browser PDF export cannot render Thai properly, use the browser print dialog as an interim fallback.
- Save as Image uses html2canvas. External font/image loading may affect export in some browsers.
- The local fallback uses simple keyword matching and questionnaire choices. It is not equivalent to individualized narrative analysis; the UI labels it as database/questionnaire-based.
- Load testing for 40–50 simultaneous students and quota verification are still required.
