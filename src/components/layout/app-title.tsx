import { Link } from '@tanstack/react-router'
import { BrandLockup } from '@/components/brand'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'

export function AppTitle() {
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size='lg'
          className='hover:bg-transparent active:bg-transparent'
          asChild
        >
          <Link to='/' onClick={() => setOpenMobile(false)}>
            <BrandLockup size='sm' hideTextOnCollapse />
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
