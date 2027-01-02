---
"@devalok/shilp-sutra": patch
---

`asChild` works on every component that accepts it. TabsTrigger, PaginationPrevious, PaginationNext, Badge, Label, AccordionTrigger, NavigationMenuTrigger, SelectTrigger, SelectItem and the sub-menu, checkbox and radio items of DropdownMenu, ContextMenu and Menubar threw "React.Children.only expected to receive a single React element child"; Checkbox and RadioGroupItem dropped the element. The component's own arrow, tick or dot now goes inside your element. PaginationPrevious and PaginationNext use the text of the element you pass, so the label can be translated. Button with `asChild` no longer renders nothing when a Server Component passes a client link that is still loading.
