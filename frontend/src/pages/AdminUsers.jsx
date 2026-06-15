import React, { useState, useEffect } from 'react';
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography, Button, Chip, Stack } from '@mui/material';
import { DeleteForever, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This removes all profiles, jobs, and application histories.')) {
      try {
        const res = await api.delete(`/admin/users/${id}`);
        if (res.data.success) {
          fetchUsers();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return <Typography align="center">Loading users...</Typography>;

  return (
    <Box p={3}>
      <Box mb={4} display="flex" alignItems="center" gap={2}>
        <Button onClick={() => navigate(-1)} startIcon={<ArrowBack />} color="inherit">
          Back
        </Button>
        <Typography variant="h4" fontWeight={800}>User Administration Directory</Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Email Address</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Role Type</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Date Registered</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u._id}>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>{u.name}</Typography>
                </TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Chip 
                    label={u.role.toUpperCase()} 
                    color={u.role === 'admin' ? 'error' : u.role === 'recruiter' ? 'secondary' : 'primary'} 
                    size="small" 
                    sx={{ fontWeight: 600 }}
                  />
                </TableCell>
                <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<DeleteForever />}
                    onClick={() => handleDeleteUser(u._id)}
                  >
                    Terminate
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AdminUsers;
