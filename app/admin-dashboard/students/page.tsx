"use client";

import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
    Users,
    FileText,
    CheckCircle,
    XCircle,
    Eye,
    RefreshCw,
    UserPlus,
} from "lucide-react";
import StudentDialogue from "@/components/admin/admin-dashboard/students/add-student-dialogue";
import StudentProfileDialog from "@/components/admin/admin-dashboard/students/student-profile-dialog";
import { AnimateText } from "@/components/ui/animate-text";
import { fetchStudents } from "@/lib/api/students";
import { getErrorDisplayMessage, withRetry } from "@/lib/api/error-handler";
import { documentTypes } from "@/lib/document-types";

interface SelectOption {
    id: string;
    name: string;
}

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    enrolledAt: string;
    program?: {
        id: string;
        name: string;
    };
    class?: {
        id: string;
        name: string;
    };
    documentsCount: number;
    documentsCompleted: number;
    formsCompleted: number;
    totalForms: number;
}

export default function StudentsPage() {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<{
        title: string;
        message: string;
        action?: string;
    } | null>(null);
    const [programs, setPrograms] = useState<SelectOption[]>([]);
    const [classes, setClasses] = useState<SelectOption[]>([]);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(
        null,
    );
    const [profileDialogOpen, setProfileDialogOpen] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        await Promise.all([loadStudents(), loadProgramsAndClasses()]);
    };

    const loadStudents = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await withRetry(() => fetchStudents(), {
                maxRetries: 2,
                initialDelay: 1000,
            });
            setStudents(response.students || []);
        } catch (err) {
            setError(getErrorDisplayMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const loadProgramsAndClasses = async () => {
        try {
            console.log("Loading programs and classes in parent component...");
            const [programsRes, classesRes] = await Promise.all([
                fetch("/api/admin/lists/programs"),
                fetch("/api/admin/lists/classes"),
            ]);

            console.log(
                "Parent - Programs response:",
                programsRes.status,
                programsRes.ok,
            );
            if (programsRes.ok) {
                const programsData = await programsRes.json();
                console.log("Parent - Programs data:", programsData);
                setPrograms(programsData);
            } else {
                console.error(
                    "Parent - Failed to fetch programs:",
                    programsRes.status,
                    await programsRes.text(),
                );
            }

            console.log(
                "Parent - Classes response:",
                classesRes.status,
                classesRes.ok,
            );
            if (classesRes.ok) {
                const classesData = await classesRes.json();
                console.log("Parent - Classes data:", classesData);
                setClasses(classesData);
            } else {
                console.error(
                    "Parent - Failed to fetch classes:",
                    classesRes.status,
                    await classesRes.text(),
                );
            }
        } catch (err) {
            console.error("Parent - Failed to load programs and classes:", err);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getCompletionColor = (completed: number, total: number) => {
        const percentage = total > 0 ? (completed / total) * 100 : 0;
        if (percentage === 100) return "bg-green-500";
        if (percentage >= 75) return "bg-yellow-500";
        if (percentage >= 50) return "bg-orange-500";
        return "bg-red-500";
    };

    const getStatusIcon = (completed: number, total: number) => {
        if (total === 0) return <XCircle className="h-4 w-4 text-gray-400" />;
        if (completed === total)
            return <CheckCircle className="h-4 w-4 text-green-500" />;
        return <XCircle className="h-4 w-4 text-red-500" />;
    };

    // Calculate summary stats
    const totalStudents = students.length;
    const totalRequiredDocuments = documentTypes.length;
    const totalDocuments = students.reduce(
        (sum, student) => sum + student.documentsCount,
        0,
    );
    const totalDocumentsCompleted = students.reduce(
        (sum, student) => sum + student.documentsCompleted,
        0,
    );
    const totalFormsCompleted = students.reduce(
        (sum, student) => sum + student.formsCompleted,
        0,
    );
    const avgFormCompletion =
        students.length > 0
            ? (totalFormsCompleted /
                  (students.length *
                      Math.max(students[0]?.totalForms || 1, 1))) *
              100
            : 0;

    const avgDocumentsCompleted =
        students.length > 0
            ? (totalDocumentsCompleted /
                  (documentTypes.length * students.length)) *
              100
            : 0;

    const avgTotalCompletion = (avgFormCompletion + avgDocumentsCompleted) / 2;

    return (
        <div className="container mx-auto py-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <AnimateText>
                        <h1 className="text-3xl font-bold">
                            Students Dashboard
                        </h1>
                    </AnimateText>
                    <AnimateText delay={0.1}>
                        <p className="text-muted-foreground">
                            Monitor student progress and document submissions
                        </p>
                    </AnimateText>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Button variant="outline" onClick={loadStudents}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </Button>
                    <StudentDialogue
                        onStudentAdded={loadStudents}
                        programs={programs}
                        classes={classes}
                    />
                </div>
            </div>

            {/* Summary Stats */}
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
                            {totalStudents}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Enrolled students
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Documents
                        </CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {totalDocuments}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Total submitted
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Forms Completed
                        </CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {totalFormsCompleted}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Across all students
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Avg. Completion
                        </CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {avgTotalCompletion.toFixed(0)}%
                        </div>
                        <Progress value={avgFormCompletion} className="mt-2" />
                    </CardContent>
                </Card>
            </div>

            {/* Students Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Student Overview</CardTitle>
                    <CardDescription>
                        Detailed view of student enrollment and completion
                        status
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-16 bg-gray-200 rounded-lg"></div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 max-w-2xl mx-auto">
                            <XCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                            <h3 className="text-lg font-semibold text-red-600 mb-2">
                                {error.title}
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                {error.message}
                            </p>
                            {error.action && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                                    <p className="text-sm text-yellow-800">
                                        <strong>Action Required:</strong>{" "}
                                        {error.action}
                                    </p>
                                </div>
                            )}
                            <Button onClick={loadStudents}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Try Again
                            </Button>
                        </div>
                    ) : students.length === 0 ? (
                        <div className="text-center py-8">
                            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-muted-foreground mb-4">
                                No students enrolled yet.
                            </p>
                            <StudentDialogue
                                onStudentAdded={loadStudents}
                                programs={programs}
                                classes={classes}
                            />
                        </div>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student</TableHead>
                                        <TableHead>Program</TableHead>
                                        <TableHead>Class</TableHead>
                                        <TableHead>Enrolled</TableHead>
                                        <TableHead>Documents</TableHead>
                                        <TableHead>Forms</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.map((student) => (
                                        <TableRow key={student.id}>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {student.firstName}{" "}
                                                        {student.lastName}
                                                    </div>
                                                    {student.email && (
                                                        <div className="text-sm text-muted-foreground">
                                                            {student.email}
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {student.program ? (
                                                    <Badge variant="secondary">
                                                        {student.program.name}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        Not assigned
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {student.class ? (
                                                    <Badge variant="outline">
                                                        {student.class.name}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-muted-foreground">
                                                        Not assigned
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {formatDate(student.enrolledAt)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {getStatusIcon(
                                                        student.documentsCount,
                                                        1,
                                                    )}
                                                    <span className="text-sm">
                                                        {student.documentsCount}{" "}
                                                        submitted
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        {getStatusIcon(
                                                            student.formsCompleted,
                                                            student.totalForms,
                                                        )}
                                                        <span className="text-sm">
                                                            {
                                                                student.formsCompleted
                                                            }
                                                            /
                                                            {student.totalForms}{" "}
                                                            completed
                                                        </span>
                                                    </div>
                                                    {student.totalForms > 0 && (
                                                        <Progress
                                                            value={
                                                                (student.formsCompleted /
                                                                    student.totalForms) *
                                                                100
                                                            }
                                                            className="w-24 h-2"
                                                        />
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedStudent(
                                                            student,
                                                        );
                                                        setProfileDialogOpen(
                                                            true,
                                                        );
                                                    }}
                                                >
                                                    <Eye className="h-4 w-4 mr-1" />
                                                    View
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Student Profile Dialog */}
            {selectedStudent && (
                <StudentProfileDialog
                    open={profileDialogOpen}
                    onOpenChange={setProfileDialogOpen}
                    student={selectedStudent}
                />
            )}
        </div>
    );
}
