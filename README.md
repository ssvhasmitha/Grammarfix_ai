# GrammarFix AI – Correct Grammar and Spelling

## Project Overview
GrammarFix AI is a web-based grammar and spelling correction application. It helps users identify and correct grammatical, spelling, and punctuation mistakes in their text.

## Technologies Used
- Next.js
- React.js
- TypeScript
- CSS
- LanguageTool API
- Git and GitHub
- Vercel

## Project Development Process

1. Created a Next.js project named GrammarFix AI.
2. Set up the project structure.
3. Designed a professional and responsive user interface.
4. Created a text input section.
5. Added a button to check grammar and spelling.
6. Created a backend API using Next.js API routes.
7. Integrated the LanguageTool API.
8. Sent user-entered text to the backend.
9. Connected the backend with the LanguageTool service.
10. Retrieved grammar and spelling suggestions.
11. Applied available corrections to the original text.
12. Displayed the corrected text.
13. Added a section to display detected mistakes.
14. Added word and character counters.
15. Implemented a copy button.
16. Added a clear text option.
17. Tested the application with different sentences.
18. Improved the user interface.
19. Prepared the project for deployment.

## Main Features

- Grammar correction
- Spelling correction
- Punctuation checking
- Capitalization checking
- Automatic text correction
- Original and corrected text comparison
- Word counter
- Character counter
- Copy corrected text
- Clear text option
- Responsive design

## Project Structure

grammarfix-ai/
│
├── app/
│   ├── api/
│   │   └── correct/
│   │       └── route.ts
│   │
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
│
├── public/
├── package.json
└── README.md

## How to Run the Project

Install dependencies:

npm install

Start the development server:

npm run dev

Open the application:

http://localhost:3000

## API Integration

The project uses the LanguageTool public API to identify grammar and spelling mistakes.

API Endpoint:

https://api.languagetool.org/v2/check

The backend sends the entered text to the API and receives correction suggestions.

No API key is required for the current public API integration.

## Future Enhancements

- AI-powered sentence rewriting
- Multiple language support
- Tone improvement
- Text summarization
- User login and registration
- Saved correction history
- Advanced writing suggestions

## Conclusion

GrammarFix AI provides a simple and user-friendly platform for improving written communication. By integrating the LanguageTool API with Next.js, the application identifies common writing mistakes and helps users produce clearer and more accurate text.
