import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../accordion'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogTitle } from '../alert-dialog'
import { Badge } from '../badge'
import { BreadcrumbLink } from '../breadcrumb'
import { Button } from '../button'
import { Checkbox } from '../checkbox'
import { Collapsible, CollapsibleContent } from '../collapsible'
import { ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSub, ContextMenuSubTrigger, ContextMenuTrigger } from '../context-menu'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../dialog'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuTrigger } from '../dropdown-menu'
import { Label } from '../label'
import { Link } from '../link'
import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSub, MenubarSubTrigger, MenubarTrigger } from '../menubar'
import { NavigationMenu, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger } from '../navigation-menu'
import { PaginationLink, PaginationNext, PaginationPrevious } from '../pagination'
import { RadioGroup, RadioGroupItem } from '../radio'
import { Select, SelectContent, SelectItem, SelectTrigger } from '../select'
import { Sheet, SheetContent, SheetTitle } from '../sheet'
import { SidebarMenuButton, SidebarMenuSubButton, SidebarProvider } from '../sidebar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs'
import { Toggle } from '../toggle'
import { ToggleGroup, ToggleGroupItem } from '../toggle-group'

const a = <a href="/x" data-testid="mine">Mine</a>
const menu = (item: React.ReactNode) => (
  <DropdownMenu open><DropdownMenuTrigger>Open</DropdownMenuTrigger><DropdownMenuContent>{item}</DropdownMenuContent></DropdownMenu>
)

const bar = (item: React.ReactNode) => (
  <Menubar value="m"><MenubarMenu value="m"><MenubarTrigger>Open</MenubarTrigger><MenubarContent>{item}</MenubarContent></MenubarMenu></Menubar>
)

const cases: Record<string, React.ReactElement> = {
  Badge: <Badge asChild>{a}</Badge>,
  'Badge with dot and icon': <Badge asChild dot startIcon={<svg />}>{a}</Badge>,
  BreadcrumbLink: <BreadcrumbLink asChild>{a}</BreadcrumbLink>,
  Button: <Button asChild>{a}</Button>,
  Label: <Label asChild>{a}</Label>,
  'Label required': <Label asChild required>{a}</Label>,
  Link: <Link asChild>{a}</Link>,
  PaginationLink: <PaginationLink asChild>{a}</PaginationLink>,
  PaginationPrevious: <PaginationPrevious asChild>{a}</PaginationPrevious>,
  PaginationNext: <PaginationNext asChild>{a}</PaginationNext>,
  TabsTrigger: <Tabs defaultValue="1"><TabsList><TabsTrigger value="1" asChild>{a}</TabsTrigger></TabsList></Tabs>,
  TabsContent: <Tabs defaultValue="1"><TabsContent value="1" asChild>{a}</TabsContent></Tabs>,
  AccordionItem: <Accordion type="single"><AccordionItem value="1" asChild>{a}</AccordionItem></Accordion>,
  AccordionTrigger: <Accordion type="single"><AccordionItem value="1"><AccordionTrigger asChild>{a}</AccordionTrigger></AccordionItem></Accordion>,
  AccordionContent: <Accordion type="single" defaultValue="1"><AccordionItem value="1"><AccordionContent asChild>{a}</AccordionContent></AccordionItem></Accordion>,
  CollapsibleContent: <Collapsible open><CollapsibleContent asChild>{a}</CollapsibleContent></Collapsible>,
  Checkbox: <Checkbox asChild aria-label="x">{a}</Checkbox>,
  DropdownMenuItem: menu(<DropdownMenuItem asChild>{a}</DropdownMenuItem>),
  DropdownMenuLabel: menu(<DropdownMenuLabel asChild>{a}</DropdownMenuLabel>),
  DropdownMenuCheckboxItem: menu(<DropdownMenuCheckboxItem asChild checked>{a}</DropdownMenuCheckboxItem>),
  DropdownMenuRadioItem: menu(<DropdownMenuRadioGroup value="1"><DropdownMenuRadioItem value="1" asChild>{a}</DropdownMenuRadioItem></DropdownMenuRadioGroup>),
  DropdownMenuSubTrigger: menu(<DropdownMenuSub><DropdownMenuSubTrigger asChild>{a}</DropdownMenuSubTrigger></DropdownMenuSub>),
  MenubarTrigger: <Menubar><MenubarMenu><MenubarTrigger asChild>{a}</MenubarTrigger></MenubarMenu></Menubar>,
  NavigationMenuTrigger: <NavigationMenu><NavigationMenuList><NavigationMenuItem><NavigationMenuTrigger asChild>{a}</NavigationMenuTrigger></NavigationMenuItem></NavigationMenuList></NavigationMenu>,
  RadioGroupItem: <RadioGroup value="1"><RadioGroupItem value="1" asChild>{a}</RadioGroupItem></RadioGroup>,
  SelectItem: <Select open value="1"><SelectTrigger aria-label="x" /><SelectContent><SelectItem value="1" asChild>{a}</SelectItem></SelectContent></Select>,
  MenubarSubTrigger: bar(<MenubarSub><MenubarSubTrigger asChild>{a}</MenubarSubTrigger></MenubarSub>),
  MenubarCheckboxItem: bar(<MenubarCheckboxItem checked asChild>{a}</MenubarCheckboxItem>),
  MenubarRadioItem: bar(<MenubarRadioGroup value="1"><MenubarRadioItem value="1" asChild>{a}</MenubarRadioItem></MenubarRadioGroup>),
  SelectTrigger: <Select><SelectTrigger asChild>{a}</SelectTrigger></Select>,
  SidebarMenuButton: <SidebarProvider><SidebarMenuButton asChild isActive>{a}</SidebarMenuButton></SidebarProvider>,
  SidebarMenuSubButton: <SidebarProvider><SidebarMenuSubButton asChild isActive>{a}</SidebarMenuSubButton></SidebarProvider>,
  Toggle: <Toggle asChild>{a}</Toggle>,
  ToggleGroupItem: <ToggleGroup type="single"><ToggleGroupItem value="1" asChild>{a}</ToggleGroupItem></ToggleGroup>,
  DialogTitle: <Dialog open><DialogContent><DialogTitle asChild>{a}</DialogTitle><DialogDescription>d</DialogDescription></DialogContent></Dialog>,
  DialogContent: <Dialog open><DialogContent asChild><section data-testid="mine"><DialogTitle>t</DialogTitle>Mine</section></DialogContent></Dialog>,
  SheetTitle: <Sheet open><SheetContent><SheetTitle asChild>{a}</SheetTitle></SheetContent></Sheet>,
  SheetContent: <Sheet open><SheetContent asChild><section data-testid="mine"><SheetTitle>t</SheetTitle>Mine</section></SheetContent></Sheet>,
  AlertDialogAction: <AlertDialog open><AlertDialogContent><AlertDialogTitle>t</AlertDialogTitle><AlertDialogAction asChild>{a}</AlertDialogAction></AlertDialogContent></AlertDialog>,
  AlertDialogCancel: <AlertDialog open><AlertDialogContent><AlertDialogTitle>t</AlertDialogTitle><AlertDialogCancel asChild>{a}</AlertDialogCancel></AlertDialogContent></AlertDialog>,
}

describe('asChild', () => {
  it.each(Object.entries(cases))('%s renders the element it is given', (_name, element) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(element)
    expect(screen.getAllByTestId('mine')).toHaveLength(1)
    expect(screen.getByTestId('mine')).toHaveTextContent('Mine')
  })

  it.each([
    ['ContextMenuSubTrigger', <ContextMenuSub><ContextMenuSubTrigger asChild>{a}</ContextMenuSubTrigger></ContextMenuSub>],
    ['ContextMenuCheckboxItem', <ContextMenuCheckboxItem checked asChild>{a}</ContextMenuCheckboxItem>],
    ['ContextMenuRadioItem', <ContextMenuRadioGroup value="1"><ContextMenuRadioItem value="1" asChild>{a}</ContextMenuRadioItem></ContextMenuRadioGroup>],
  ])('%s renders the element it is given', async (_name, item) => {
    render(<ContextMenu><ContextMenuTrigger>Area</ContextMenuTrigger><ContextMenuContent>{item}</ContextMenuContent></ContextMenu>)
    await userEvent.pointer({ keys: '[MouseRight]', target: screen.getByText('Area') })
    expect(await screen.findByTestId('mine')).toHaveTextContent('Mine')
    expect(screen.getByTestId('mine').querySelector('svg')).not.toBeNull()
  })

  it.each([
    'Badge with dot and icon', 'PaginationPrevious', 'PaginationNext', 'AccordionTrigger', 'NavigationMenuTrigger', 'SelectTrigger',
    'SelectItem', 'DropdownMenuSubTrigger', 'DropdownMenuCheckboxItem', 'DropdownMenuRadioItem', 'MenubarSubTrigger', 'MenubarCheckboxItem',
    'MenubarRadioItem', 'RadioGroupItem',
  ])('%s puts its own icon inside that element', (name) => {
    render(cases[name])
    expect(screen.getByTestId('mine').querySelector('svg')).not.toBeNull()
  })

  it('Checkbox shows its tick inside the given element', () => {
    render(<Checkbox asChild checked aria-label="x"><button data-testid="mine">Mine</button></Checkbox>)
    expect(screen.getByRole('checkbox')).toBe(screen.getByTestId('mine'))
    expect(screen.getByTestId('mine').querySelector('svg')).not.toBeNull()
  })

  it('Label keeps its required mark', () => {
    render(cases['Label required'])
    expect(screen.getByTestId('mine')).toHaveTextContent('Mine*')
  })

  it('TabsTrigger gives a link the tab role and still switches', async () => {
    render(
      <Tabs defaultValue="1">
        <TabsList><TabsTrigger value="1">One</TabsTrigger><TabsTrigger value="2" asChild><a href="#two">Two</a></TabsTrigger></TabsList>
        <TabsContent value="1">First</TabsContent><TabsContent value="2">Second</TabsContent>
      </Tabs>,
    )
    const two = screen.getByRole('tab', { name: 'Two' })
    expect(two.tagName).toBe('A')
    await userEvent.click(two)
    expect(screen.getByText('Second')).toBeInTheDocument()
  })

  it('PaginationPrevious and PaginationNext take the text of the link', () => {
    render(<><PaginationPrevious asChild><a href="?p=1">Zurück</a></PaginationPrevious><PaginationNext asChild><a href="?p=3">Weiter</a></PaginationNext></>)
    expect(screen.getByRole('link', { name: 'Zurück' })).toHaveAttribute('href', '?p=1')
    expect(screen.getByRole('link', { name: 'Weiter' })).toHaveAttribute('href', '?p=3')
    expect(screen.queryByText('Previous')).toBeNull()
  })

  it('an empty link gets the default text and name', () => {
    render(<PaginationPrevious asChild>{React.createElement('a', { href: '?p=1' })}</PaginationPrevious>)
    expect(screen.getByRole('link', { name: 'Go to previous page' })).toHaveTextContent('Previous')
  })

  it('a link whose text is switched off gets the default text and name', () => {
    render(<PaginationNext asChild><a href="?p=3">{false}</a></PaginationNext>)
    expect(screen.getByRole('link', { name: 'Go to next page' })).toHaveTextContent('Next')
  })

  it('Badge: the dismiss button does not follow the link', async () => {
    const onDismiss = vi.fn()
    render(<Badge asChild onDismiss={onDismiss}><a href="#followed">Tag</a></Badge>)
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    await act(async () => { screen.getByRole('button').dispatchEvent(event) })
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })

  it('TabsTrigger as a link: Space picks the tab and does not scroll the page', async () => {
    render(
      <Tabs defaultValue="1" activationMode="manual">
        <TabsList><TabsTrigger value="1">One</TabsTrigger><TabsTrigger value="2" asChild><a href="#two">Two</a></TabsTrigger></TabsList>
        <TabsContent value="1">First</TabsContent><TabsContent value="2">Second</TabsContent>
      </Tabs>,
    )
    const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    await act(async () => { screen.getByRole('tab', { name: 'Two' }).dispatchEvent(event) })
    expect(event.defaultPrevented).toBe(true)
    expect(screen.getByText('Second')).toBeInTheDocument()
  })

  it('a link that takes a function as children keeps its text', () => {
    const NavLink = ({ children, ...props }: { children: (state: { isActive: boolean }) => React.ReactNode; href: string }) => (
      <a {...props}>{children({ isActive: true })}</a>
    )
    render(
      <Tabs defaultValue="1">
        <TabsList><TabsTrigger value="1" asChild><NavLink href="#one">{({ isActive }) => (isActive ? 'Here' : 'There')}</NavLink></TabsTrigger></TabsList>
      </Tabs>,
    )
    expect(screen.getByRole('tab', { name: 'Here' })).toBeInTheDocument()
  })

  it('without asChild, Previous stays as it was', () => {
    render(<PaginationPrevious />)
    expect(screen.getByRole('button', { name: 'Go to previous page' })).toHaveTextContent('Previous')
  })

  it.each([
    ['Badge', (c: React.ReactNode) => <Badge asChild>{c}</Badge>],
    ['PaginationNext', (c: React.ReactNode) => <PaginationNext asChild>{c}</PaginationNext>],
    ['Button', (c: React.ReactNode) => <Button asChild>{c}</Button>],
  ])('%s accepts an element that a Server Component passes as a lazy node', async (_name, wrap) => {
    const lazy = { $$typeof: Symbol.for('react.lazy'), _payload: Promise.resolve(a), _init: () => a } as unknown as React.ReactNode
    await act(async () => { render(<React.Suspense>{wrap(lazy)}</React.Suspense>) })
    expect(screen.getByTestId('mine')).toHaveTextContent('Mine')
  })
})
