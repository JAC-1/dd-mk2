import { AnimateText } from "@/components/ui/animate-text";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    BarChart3,
    FileText,
    FolderOpen,
    HardDrive,
    Users,
} from "lucide-react";
import Link from "next/link";
import { db } from "@/app/db";
import { students, programs, forms, formSubmissions } from "@/app/db/schema";
import { count } from "drizzle-orm";

export default async function AdminDashboard() {
    // Fetch actual counts from database with minimal queries
    const [studentsCount, programsCount, formsCount, submissionsCount] =
        await Promise.all([
            db
                .select({ count: count() })
                .from(students)
                .then((res) => res[0].count),
            db
                .select({ count: count() })
                .from(programs)
                .then((res) => res[0].count),
            db
                .select({ count: count() })
                .from(forms)
                .then((res) => res[0].count),
            db
                .select({ count: count() })
                .from(formSubmissions)
                .then((res) => res[0].count),
        ]);

    const stats = {
        students: studentsCount,
        programs: programsCount,
        forms: formsCount,
        submissions: submissionsCount,
    };

    return (
        <div className="container mx-auto py-6">
            <div className="mb-8">
                <AnimateText
                    text="Admin Dashboard"
                    as="h1"
                    className="text-3xl font-bold"
                />
                <AnimateText
                    text="Welcome to the Dream Docs admin panel"
                    as="p"
                    className="text-muted-foreground"
                    delay={0.1}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Students
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.students}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Active students in the system
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Programs
                        </CardTitle>
                        <FolderOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.programs}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Active programs
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Forms
                        </CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.forms}</div>
                        <p className="text-xs text-muted-foreground">
                            Available forms
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Submissions
                        </CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.submissions}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Form submissions received
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="mt-8">
                <AnimateText
                    text="Quick Actions"
                    as="h2"
                    className="text-xl font-semibold mb-4"
                    delay={0.2}
                />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Link href="/admin-dashboard/students">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    Manage Students
                                </CardTitle>
                                <CardDescription>
                                    Add, edit, and view student information
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>

                    <Link href="/admin-dashboard/programs">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FolderOpen className="h-5 w-5" />
                                    Manage Programs
                                </CardTitle>
                                <CardDescription>
                                    Create and organize educational programs
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>

                    <Link href="/admin-dashboard/forms">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Manage Forms
                                </CardTitle>
                                <CardDescription>
                                    Design and manage forms for data collection
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>

                    <Link href="/admin-dashboard/documents">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <HardDrive className="h-5 w-5" />
                                    View Documents
                                </CardTitle>
                                <CardDescription>
                                    Browse and manage documents in storage
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>
                </div>
            </div>
        </div>
    );
}
