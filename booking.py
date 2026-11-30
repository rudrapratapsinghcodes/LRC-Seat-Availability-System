
from datetime import datetime, date, time
from mysql.connector import Error

from database import get_connection


# -----------------------------------
# Register Student
# -----------------------------------

def register_student(student_id, name):
    connection = get_connection()

    if connection is None:
        return False, "Database connection failed."

    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO students (student_id, name)
            VALUES (%s, %s)
            ON DUPLICATE KEY UPDATE name = %s
        """, (student_id, name, name))

        connection.commit()
        return True, "Student registered successfully."

    except Error as e:
        connection.rollback()
        return False, f"Registration error: {e}"

    finally:
        cursor.close()
        connection.close()


# -----------------------------------
# Validate Time Slot
# -----------------------------------

def validate_time_slot(start_time, end_time):
    """
    Accepts fixed one-hour slots only.
    Example: 09:00 to 10:00
    """

    try:
        start = datetime.strptime(start_time, "%H:%M").time()
        end = datetime.strptime(end_time, "%H:%M").time()

        if start.minute != 0 or end.minute != 0:
            return False

        start_minutes = start.hour * 60 + start.minute
        end_minutes = end.hour * 60 + end.minute

        return end_minutes - start_minutes == 60

    except ValueError:
        return False


# -----------------------------------
# Book Seat
# -----------------------------------

def book_seat(student_id, seat_id, booking_date,
              start_time, end_time):

    if not validate_time_slot(start_time, end_time):
        return False, "Invalid slot. Use a fixed one-hour slot."

    connection = get_connection()

    if connection is None:
        return False, "Database connection failed."

    cursor = connection.cursor()

    try:
        # Start transaction
        connection.start_transaction()

        # Check student exists
        cursor.execute("""
            SELECT student_id
            FROM students
            WHERE student_id = %s
            FOR UPDATE
        """, (student_id,))

        student = cursor.fetchone()

        if student is None:
            connection.rollback()
            return False, "Student is not registered."

        # Check seat exists
        cursor.execute("""
            SELECT seat_id
            FROM seats
            WHERE seat_id = %s
        """, (seat_id,))

        seat = cursor.fetchone()

        if seat is None:
            connection.rollback()
            return False, "Seat does not exist."

        # Check daily booking limit
        cursor.execute("""
            SELECT COUNT(*)
            FROM bookings
            WHERE student_id = %s
              AND booking_date = %s
              AND status IN ('booked', 'completed')
        """, (student_id, booking_date))

        booking_count = cursor.fetchone()[0]

        if booking_count >= 4:
            connection.rollback()
            return False, "Daily limit reached: maximum 4 bookings."

        # Check overlapping booking for this student
        cursor.execute("""
            SELECT booking_id
            FROM bookings
            WHERE student_id = %s
              AND booking_date = %s
              AND status = 'booked'
              AND start_time < %s
              AND end_time > %s
            FOR UPDATE
        """, (
            student_id,
            booking_date,
            end_time,
            start_time
        ))

        existing_student_booking = cursor.fetchone()

        if existing_student_booking:
            connection.rollback()
            return False, "You already have a booking during this time."

        # Check seat availability
        cursor.execute("""
            SELECT booking_id
            FROM bookings
            WHERE seat_id = %s
              AND booking_date = %s
              AND status = 'booked'
              AND start_time < %s
              AND end_time > %s
            FOR UPDATE
        """, (
            seat_id,
            booking_date,
            end_time,
            start_time
        ))

        existing_seat_booking = cursor.fetchone()

        if existing_seat_booking:
            connection.rollback()
            return False, "This seat is already booked for that time."

        # Create booking
        cursor.execute("""
            INSERT INTO bookings (
                student_id,
                seat_id,
                booking_date,
                start_time,
                end_time,
                status
            )
            VALUES (%s, %s, %s, %s, %s, 'booked')
        """, (
            student_id,
            seat_id,
            booking_date,
            start_time,
            end_time
        ))

        connection.commit()

        return True, "Seat booked successfully!"

    except Error as e:
        connection.rollback()
        return False, f"Booking error: {e}"

    finally:
        cursor.close()
        connection.close()


# -----------------------------------
# Cancel Booking
# -----------------------------------

def cancel_booking(booking_id, student_id):
    connection = get_connection()

    if connection is None:
        return False, "Database connection failed."

    cursor = connection.cursor()

    try:
        cursor.execute("""
            UPDATE bookings
            SET status = 'cancelled'
            WHERE booking_id = %s
              AND student_id = %s
              AND status = 'booked'
        """, (booking_id, student_id))

        connection.commit()

        if cursor.rowcount == 0:
            return False, "Booking not found or already cancelled."

        return True, "Booking cancelled successfully."

    except Error as e:
        connection.rollback()
        return False, f"Cancellation error: {e}"

    finally:
        cursor.close()
        connection.close()


# -----------------------------------
# Get Student Booking History
# -----------------------------------

def get_student_bookings(student_id):
    connection = get_connection()

    if connection is None:
        return []

    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                booking_id,
                seat_id,
                booking_date,
                start_time,
                end_time,
                status
            FROM bookings
            WHERE student_id = %s
            ORDER BY booking_date DESC, start_time DESC
        """, (student_id,))

        return cursor.fetchall()

    except Error as e:
        print("History error:", e)
        return []

    finally:
        cursor.close()
        connection.close()


# -----------------------------------
# Get Available Seats
# -----------------------------------

def get_available_seats(booking_date, start_time, end_time):
    connection = get_connection()

    if connection is None:
        return []

    cursor = connection.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT seat_id, floor, zone, seat_type, capacity
            FROM seats
            WHERE seat_id NOT IN (
                SELECT seat_id
                FROM bookings
                WHERE booking_date = %s
                  AND status = 'booked'
                  AND start_time < %s
                  AND end_time > %s
            )
            ORDER BY floor, zone, seat_id
        """, (
            booking_date,
            end_time,
            start_time
        ))

        return cursor.fetchall()

    except Error as e:
        print("Available seats error:", e)
        return []

    finally:
        cursor.close()
        connection.close()
