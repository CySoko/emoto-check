# Standing Lessons

Lessons promoted from closed loops. Each one changes how future work is done. This doc is read at the start of every session and is read-only during a loop. It grows only when a loop closes, with Cy's approval.

1. **Law facts come from the source itself.** Next time, draft law facts from the statute, legislature or DMV page itself instead of from summaries or AI research, because New Jersey's summaries disagreed with each other and the Gemini research cited cases and rulings that didn't exist. *From loop 0.*
2. **Test against real listings, not only unit tests.** Next time, run every change against real listings as well as the unit tests, because the first live test caught two wrong answers the unit tests had passed: a Sur-Ron's footpegs read as pedals, and "register it" for a bike Colorado won't allow on the road. *From loop 0.*
3. **A sourced catalog spec beats the AI's read of a photo.** Next time a sourced catalog spec and the AI's read of a photo disagree, use the catalog, because the photo read is what mistook footpegs for pedals. *From loop 0.*
4. **Structured output, not forced tool calls.** Next time, get structured AI output with a JSON schema (`output_config.format`) instead of a forced tool call, because Claude 5.5 models reject forced tool calls and the first live test failed with a 400. *From loop 0.*
