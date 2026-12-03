import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { BorrowStatus, BookingStatus, Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LIBRARIAN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // GET /admin/borrow-requests
  @Get('borrow-requests')
  findAllBorrowRequests() {
    return this.adminService.findAllBorrowRequests();
  }

  // PATCH /admin/borrow-requests/:id
  @Patch('borrow-requests/:id')
  updateBorrowRequestStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: BorrowStatus,
  ) {
    return this.adminService.updateBorrowRequestStatus(id, status);
  }

  // GET /admin/bookings
  @Get('bookings')
  findAllBookings() {
    return this.adminService.findAllBookings();
  }

  // PATCH /admin/bookings/:id
  @Patch('bookings/:id')
  updateBookingStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: BookingStatus,
  ) {
    return this.adminService.updateBookingStatus(id, status);
  }
}