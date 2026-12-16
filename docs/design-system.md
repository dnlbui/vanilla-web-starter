# Responsive layout

For a new project, choose a [visual direction](product-design/README.md) before adapting the example. The colors, breakpoints and layouts below describe Grove.

The CSS variables in styles.css define paper, ink, muted text, borders and the primary accent. Use the shared button, field, task row and panel styles before adding new ones.

Above 760px the workspace has a side rail and centered dialogs. At smaller widths the rail becomes bottom navigation and dialogs fill the viewport. Keep the same form elements across breakpoints. When genuinely different components are needed, keep one state owner, render the alternative controls from shared data and hide inactive controls from the keyboard.

Check at 320px and desktop width. Resize with text entered and a child modal open. Back should restore the parent form and focus without extra history entries.
