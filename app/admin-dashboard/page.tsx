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
                <AnimateText className="text-3xl font-bold">
                    <h1>管理ダッシュボード</h1>
                </AnimateText>
                <AnimateText className="text-muted-foreground" delay={0.1}>
                    <p>Dream Docs管理パネルへようこそ</p>
                </AnimateText>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            総学生数
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.students}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            システム内の登録学生
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            プログラム
                        </CardTitle>
                        <FolderOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.programs}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            有効なプログラム
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            フォーム
                        </CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.forms}</div>
                        <p className="text-xs text-muted-foreground">
                            利用可能なフォーム
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            提出数
                        </CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats.submissions}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            受信したフォーム提出
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="mt-8">
                <AnimateText className="text-xl font-semibold mb-4" delay={0.2}>
                    <h2>クイックアクション</h2>
                </AnimateText>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Link href="/admin-dashboard/students">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    学生管理
                                </CardTitle>
                                <CardDescription>
                                    学生情報の追加、編集、閲覧
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>

                    <Link href="/admin-dashboard/programs">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FolderOpen className="h-5 w-5" />
                                    プログラム管理
                                </CardTitle>
                                <CardDescription>
                                    教育プログラムの作成と管理
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>

                    <Link href="/admin-dashboard/forms">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    フォーム管理
                                </CardTitle>
                                <CardDescription>
                                    データ収集用フォームの設計と管理
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>

                    <Link href="/admin-dashboard/documents">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <HardDrive className="h-5 w-5" />
                                    ドキュメント管理
                                </CardTitle>
                                <CardDescription>
                                    ストレージ内のドキュメントの閲覧と管理
                                </CardDescription>
                            </CardHeader>
                        </Card>
                    </Link>
                </div>
            </div>
        </div>
    );
}
