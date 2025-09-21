"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Calendar,
    Home,
    Play,
    Search,
    TrendingUp,
    Trophy,
    Tv,
    Users,
    Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const navigation = [
    {
        title: "Overview",
        items: [
            {
                title: "Dashboard",
                href: "/",
                icon: Home,
                description: "Main dashboard with live matches",
            },
            {
                title: "Live Matches",
                href: "/live",
                icon: Zap,
                description: "Currently live sporting events",
                badge: "LIVE",
                badgeVariant: "destructive" as const,
            },
            {
                title: "Upcoming",
                href: "/upcoming",
                icon: Calendar,
                description: "Scheduled matches and events",
            },
            {
                title: "Browse",
                href: "/browse",
                icon: Search,
                description: "Search and filter matches",
            },
        ],
    },
    {
        title: "Sports",
        items: [
            {
                title: "Football",
                href: "/sports/football",
                icon: Trophy,
                description: "Soccer matches worldwide",
            },
            {
                title: "American Football",
                href: "/sports/american-football",
                icon: Play,
                description: "NFL and college football",
            },
            {
                title: "Basketball",
                href: "/sports/basketball",
                icon: Users,
                description: "NBA, college, and international",
            },
            {
                title: "Tennis",
                href: "/sports/tennis",
                icon: TrendingUp,
                description: "ATP, WTA, and Grand Slams",
            },
            {
                title: "All Sports",
                href: "/sports",
                icon: Tv,
                description: "View all available sports",
            },
        ],
    },
];

interface AppSidebarProps {
    className?: string;
}

export function AppSidebar({ className }: AppSidebarProps) {
    const pathname = usePathname();

    return (
        <Sidebar className={cn("border-r", className)}>
            <SidebarHeader className="p-6">
                <Link href="/" className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Tv className="h-4 w-4" />
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">
                            StreamSports
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                            Live Sports Streaming
                        </span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                {navigation.map((group) => (
                    <SidebarGroup key={group.title}>
                        <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((item) => {
                                    const isActive = pathname === item.href;

                                    return (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                            >
                                                <Link
                                                    href={item.href}
                                                    className="group"
                                                >
                                                    <item.icon className="h-4 w-4" />
                                                    <span className="flex-1">
                                                        {item.title}
                                                    </span>
                                                    {item.badge && (
                                                        <Badge
                                                            variant={
                                                                item.badgeVariant ||
                                                                "secondary"
                                                            }
                                                            className="ml-auto h-5 px-1.5 text-xs"
                                                        >
                                                            {item.badge}
                                                        </Badge>
                                                    )}
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>
        </Sidebar>
    );
}
