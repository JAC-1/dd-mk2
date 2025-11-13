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
import {
  Users,
  MapPin,
  Calendar,
  CheckCircle,
  Eye,
  RefreshCw,
  Plus,
} from "lucide-react";
import AddProgramDialog from "@/components/admin/admin-dashboard/programs/add-program-dialog";
import EditProgramDialog from "@/components/admin/admin-dashboard/programs/edit-program-dialog";
import { AnimateText } from "@/components/ui/animate-text";
import { fetchPrograms } from "@/lib/api/programs";

interface Program {
  id: string;
  name: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  studentCount: number;
  classCount: number;
}

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchPrograms();
      setPrograms(response.programs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load programs");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning":
        return "bg-gray-500";
      case "recruitment":
        return "bg-blue-500";
      case "document_submission":
        return "bg-yellow-500";
      case "in_progress":
        return "bg-green-500";
      case "finished":
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusBadge = (status: string) => {
    const color = getStatusColor(status);
    return (
      <Badge className={`${color} text-white`}>
        {status.replace("_", " ").toUpperCase()}
      </Badge>
    );
  };

  // Calculate summary stats
  const totalPrograms = programs.length;
  const totalStudents = programs.reduce(
    (sum, program) => sum + program.studentCount,
    0,
  );
  const activePrograms = programs.filter(
    (p) => p.status === "in_progress" || p.status === "recruitment",
  ).length;
  const completedPrograms = programs.filter(
    (p) => p.status === "finished",
  ).length;

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <AnimateText>
            <h1 className="text-3xl font-bold">Programs Dashboard</h1>
          </AnimateText>
          <AnimateText delay={0.1}>
            <p className="text-muted-foreground">
              Manage programs, track participation, and monitor progress
            </p>
          </AnimateText>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={loadPrograms}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <AddProgramDialog onProgramAdded={loadPrograms} />
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Add Class
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Programs
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPrograms}</div>
            <p className="text-xs text-muted-foreground">Active programs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Students
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              Enrolled across programs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Programs
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePrograms}</div>
            <p className="text-xs text-muted-foreground">
              In progress or recruiting
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Completed Programs
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedPrograms}</div>
            <p className="text-xs text-muted-foreground">Finished programs</p>
          </CardContent>
        </Card>
      </div>

      {/* Programs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Program Overview</CardTitle>
          <CardDescription>
            Detailed view of all programs, their status, and participation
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
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={loadPrograms}>Try Again</Button>
            </div>
          ) : programs.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-muted-foreground mb-4">
                No programs created yet.
              </p>
              <AddProgramDialog onProgramAdded={loadPrograms} />
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Program</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Participants</TableHead>
                    <TableHead>Classes</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {programs.map((program) => (
                    <TableRow key={program.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{program.name}</div>
                          {program.description && (
                            <div className="text-sm text-muted-foreground">
                              {program.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {program.location ? (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{program.location}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Not set</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        <div>
                          <div>Start: {formatDate(program.startDate)}</div>
                          <div>End: {formatDate(program.endDate)}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(program.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {program.studentCount} students
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {program.classCount} classes
                        </span>
                      </TableCell>
                      <TableCell>
                        <EditProgramDialog program={program} onProgramUpdated={loadPrograms} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          </CardContent>
          </Card>
      {/* Program Details Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Program Details</CardTitle>
          <CardDescription>
            Detailed information and management options for each program
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {programs.map((program) => (
              <Card key={program.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{program.name}</CardTitle>
                  <CardDescription>
                    {program.location ? (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {program.location}
                      </div>
                    ) : (
                      "No location set"
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">
                      {program.description || "No description provided."}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Start Date:</span>
                      <div className="text-muted-foreground">{formatDate(program.startDate)}</div>
                    </div>
                    <div>
                      <span className="font-medium">End Date:</span>
                      <div className="text-muted-foreground">{formatDate(program.endDate)}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Students:</span>
                      <div className="text-muted-foreground">{program.studentCount}</div>
                    </div>
                    <div>
                      <span className="font-medium">Classes:</span>
                      <div className="text-muted-foreground">{program.classCount}</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>{getStatusBadge(program.status)}</div>
                    <EditProgramDialog program={program} onProgramUpdated={loadPrograms} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
