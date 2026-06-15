const Job = require('../models/Job');

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Recruiter only)
exports.createJob = async (req, res, next) => {
  try {
    const { title, company, location, salaryRange, experienceRequired, skillsRequired, description } = req.body;

    const job = await Job.create({
      title,
      company,
      location,
      salaryRange,
      experienceRequired: Number(experienceRequired) || 0,
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : skillsRequired ? skillsRequired.split(',').map(s => s.trim()) : [],
      description,
      recruiterId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Job posting created successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs (with query filters)
// @route   GET /api/jobs
// @access  Public
exports.getJobs = async (req, res, next) => {
  try {
    const { search, location, experience, salary, skill } = req.query;
    const query = { status: 'open' };

    // Text search on title/company/description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by max experience required (find jobs requiring <= input experience)
    if (experience) {
      query.experienceRequired = { $lte: Number(experience) };
    }

    // Filter by salary
    if (salary) {
      query.salaryRange = { $regex: salary, $options: 'i' };
    }

    // Filter by specific skill
    if (skill) {
      query.skillsRequired = { $in: [new RegExp(skill, 'i')] };
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found' });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job listing
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter only, must be owner)
exports.updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found' });
    }

    // Make sure user is job owner or admin
    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this job listing' });
    }

    const { title, company, location, salaryRange, experienceRequired, skillsRequired, description, status } = req.body;

    if (title !== undefined) job.title = title;
    if (company !== undefined) job.company = company;
    if (location !== undefined) job.location = location;
    if (salaryRange !== undefined) job.salaryRange = salaryRange;
    if (experienceRequired !== undefined) job.experienceRequired = Number(experienceRequired);
    if (skillsRequired !== undefined) {
      job.skillsRequired = Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(',').map(s => s.trim());
    }
    if (description !== undefined) job.description = description;
    if (status !== undefined) job.status = status;

    await job.save();

    res.status(200).json({
      success: true,
      message: 'Job posting updated successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job listing
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter only, must be owner)
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found' });
    }

    // Make sure user is job owner or admin
    if (job.recruiterId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this job listing' });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job posting deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get jobs posted by the recruiter
// @route   GET /api/jobs/recruiter/myjobs
// @access  Private (Recruiter only)
exports.getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};
