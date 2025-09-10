import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Users, Calendar, DollarSign, TrendingUp, Activity, 
  Clock, Star, AlertCircle, RefreshCw 
} from "lucide-react";
import { apiService, type User, type Analytics } from '../utils/apiService';

interface AnalyticsDashboardProps {
  user: User;
}

const CHART_COLORS = ['#4a7c59', '#8fbc8f', '#e8d5b7', '#d2b48c', '#9acd32'];

export default function AnalyticsDashboard({ user }: AnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getAnalytics(user.access_token);
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [user.access_token]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin" />
            <span>Loading analytics...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Unable to Load Analytics</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchAnalytics} variant="outline">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Prepare data for charts
  const appointmentStatusData = Object.entries(analytics.appointments_by_status).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count,
    nameHindi: status === 'scheduled' ? 'निर्धारित' : 
                status === 'completed' ? 'पूर्ण' : 
                status === 'cancelled' ? 'रद्द' : status
  }));

  const therapyPopularityData = analytics.popular_therapies.map((therapy) => ({
    name: therapy.therapy,
    count: therapy.count
  }));

  const wellnessTrendsData = analytics.wellness_trends.slice(-14).map(trend => ({
    date: new Date(trend.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    overall: Math.round(trend.avg_overall),
    stress: Math.round(trend.avg_stress),
    sleep: Math.round(trend.avg_sleep),
    energy: Math.round(trend.avg_energy)
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-medium">Analytics Dashboard</h1>
          <p className="text-muted-foreground">विश्लेषण डैशबोर्ड</p>
        </div>
        <Button onClick={fetchAnalytics} variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-xs text-muted-foreground">कुल मरीज़</p>
                <p className="text-2xl font-bold">{analytics.total_patients}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Doctors</p>
                <p className="text-xs text-muted-foreground">कुल डॉक्टर</p>
                <p className="text-2xl font-bold">{analytics.total_doctors}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Appointments</p>
                <p className="text-xs text-muted-foreground">कुल अपॉइंटमेंट</p>
                <p className="text-2xl font-bold">{analytics.total_appointments}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Revenue (This Month)</p>
                <p className="text-xs text-muted-foreground">इस महीने की आय</p>
                <p className="text-2xl font-bold">₹{analytics.revenue_this_month.toLocaleString('en-IN')}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Tabs defaultValue="appointments" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="therapies">Therapies</TabsTrigger>
          <TabsTrigger value="wellness">Wellness</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="appointments" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Appointment Status Distribution</CardTitle>
                <p className="text-sm text-muted-foreground">अपॉइंटमेंट स्थिति वितरण</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={appointmentStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {appointmentStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appointment Metrics</CardTitle>
                <p className="text-sm text-muted-foreground">अपॉइंटमेंट मेट्रिक्स</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-accent/30 rounded-lg">
                  <span>Scheduled</span>
                  <Badge variant="outline">{analytics.appointments_by_status.scheduled}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-accent/30 rounded-lg">
                  <span>Completed</span>
                  <Badge variant="outline">{analytics.appointments_by_status.completed}</Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-accent/30 rounded-lg">
                  <span>Cancelled</span>
                  <Badge variant="outline">{analytics.appointments_by_status.cancelled}</Badge>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Completion Rate</span>
                    <span className="font-bold text-primary">
                      {analytics.total_appointments > 0 ? 
                        Math.round((analytics.appointments_by_status.completed / analytics.total_appointments) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="therapies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Most Popular Therapies</CardTitle>
              <p className="text-sm text-muted-foreground">सबसे लोकप्रिय चिकित्सा</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={therapyPopularityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4a7c59" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wellness" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Wellness Trends (Last 14 Days)</CardTitle>
              <p className="text-sm text-muted-foreground">कल्याण रुझान (पिछले 14 दिन)</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={wellnessTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="overall" stroke="#4a7c59" name="Overall Score" />
                  <Line type="monotone" dataKey="stress" stroke="#e8d5b7" name="Stress Level" />
                  <Line type="monotone" dataKey="sleep" stroke="#8fbc8f" name="Sleep Quality" />
                  <Line type="monotone" dataKey="energy" stroke="#d2b48c" name="Energy Level" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <p className="text-sm text-muted-foreground">सिस्टम स्वास्थ्य</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Active Users</span>
                  <Badge variant="secondary">{analytics.total_patients + analytics.total_doctors}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total Appointments</span>
                  <Badge variant="secondary">{analytics.total_appointments}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Revenue Generated</span>
                  <Badge variant="secondary">₹{analytics.revenue_this_month.toLocaleString('en-IN')}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Popular Therapies</span>
                  <Badge variant="secondary">{analytics.popular_therapies.length}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
                <p className="text-sm text-muted-foreground">त्वरित आंकड़े</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-accent/30 rounded-lg">
                    <div className="text-lg font-bold text-primary">
                      {analytics.total_patients > 0 ? 
                        Math.round(analytics.total_appointments / analytics.total_patients * 10) / 10 : 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Appointments/Patient</div>
                  </div>
                  <div className="text-center p-3 bg-accent/30 rounded-lg">
                    <div className="text-lg font-bold text-primary">
                      {analytics.total_appointments > 0 ? 
                        Math.round(analytics.revenue_this_month / analytics.total_appointments) : 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Avg Revenue/Appointment</div>
                  </div>
                  <div className="text-center p-3 bg-accent/30 rounded-lg">
                    <div className="text-lg font-bold text-primary">
                      {analytics.total_doctors > 0 ? 
                        Math.round(analytics.total_appointments / analytics.total_doctors * 10) / 10 : 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Appointments/Doctor</div>
                  </div>
                  <div className="text-center p-3 bg-accent/30 rounded-lg">
                    <div className="text-lg font-bold text-primary">
                      {analytics.wellness_trends.length > 0 ? 
                        Math.round(analytics.wellness_trends[analytics.wellness_trends.length - 1]?.avg_overall || 0) : 0}
                    </div>
                    <div className="text-xs text-muted-foreground">Latest Wellness Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}