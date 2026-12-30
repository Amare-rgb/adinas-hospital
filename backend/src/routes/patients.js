const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const prisma = require('../lib/prisma');

const getPatientForUser = async (userId) => {
  return prisma.patient.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          avatar: true,
        },
      },
    },
  });
};

router.get('/me', auth, async (req, res) => {
  try {
    const patient = await getPatientForUser(req.user.id);

    if (!patient) {
      return res.json({
        success: true,
        data: {
          patient: null,
          appointmentsCount: 0,
          prescriptionsCount: 0,
          recordsCount: 0,
        },
      });
    }

    const [appointmentsCount, prescriptionsCount, recordsCount] = await Promise.all([
      prisma.appointment.count({ where: { patientId: patient.id } }),
      prisma.prescription.count({ where: { patientId: patient.id } }),
      prisma.medicalNote.count({ where: { patientId: patient.id, isPrivate: false } }),
    ]);

    res.json({
      success: true,
      data: {
        patient,
        appointmentsCount,
        prescriptionsCount,
        recordsCount,
      },
    });
  } catch (error) {
    console.error('Get patient profile error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch patient profile' });
  }
});

router.get('/me/records', auth, async (req, res) => {
  try {
    const patient = await getPatientForUser(req.user.id);
    if (!patient) {
      return res.json({ success: true, data: { notes: [], admissions: [] } });
    }

    const [notes, admissions] = await Promise.all([
      prisma.medicalNote.findMany({
        where: { patientId: patient.id, isPrivate: false },
        orderBy: { createdAt: 'desc' },
        include: {
          doctor: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      }),
      prisma.admission.findMany({
        where: { patientId: patient.id },
        orderBy: { admittedAt: 'desc' },
      }),
    ]);

    res.json({ success: true, data: { notes, admissions } });
  } catch (error) {
    console.error('Get patient records error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch patient records' });
  }
});

router.get('/me/prescriptions', auth, async (req, res) => {
  try {
    const patient = await getPatientForUser(req.user.id);
    if (!patient) {
      return res.json({ success: true, data: [] });
    }

    const prescriptions = await prisma.prescription.findMany({
      where: { patientId: patient.id },
      orderBy: { prescribedAt: 'desc' },
      include: {
        doctor: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        appointment: {
          select: { id: true, date: true, time: true, status: true },
        },
      },
    });

    res.json({ success: true, data: prescriptions });
  } catch (error) {
    console.error('Get patient prescriptions error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch prescriptions' });
  }
});

router.get('/me/messages', auth, async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: req.user.id }, { recipientId: req.user.id }],
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, email: true } },
        recipient: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Get patient messages error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
});

router.post('/me/messages', auth, async (req, res) => {
  try {
    const { subject, content, recipientId } = req.body || {};
    if (!content || String(content).trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Message content is required' });
    }

    let finalRecipientId = recipientId;
    if (!finalRecipientId) {
      const admin = await prisma.user.findFirst({
        where: {
          role: { in: ['ADMIN', 'SUPER_ADMIN'] },
          isActive: true,
        },
        orderBy: { createdAt: 'asc' },
        select: { id: true },
      });
      finalRecipientId = admin?.id;
    }

    if (!finalRecipientId) {
      return res.status(400).json({ success: false, error: 'No recipient available' });
    }

    const message = await prisma.message.create({
      data: {
        senderId: req.user.id,
        recipientId: finalRecipientId,
        subject: subject ? String(subject).trim() : null,
        content: String(content).trim(),
      },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, email: true } },
        recipient: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    console.error('Send patient message error:', error);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
});

module.exports = router;
