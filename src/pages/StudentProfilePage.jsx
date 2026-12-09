import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, Lock, Save, UserCheck } from 'lucide-react';
import { CdacEmblem } from '../components/CdacBranding';
import { DEFAULT_COURSE_META, PASS_OUT_YEARS } from '../data/mockData';
import { studentsApi } from '../api/client';

const EMPTY_PROFILE = {
  courseId: DEFAULT_COURSE_META.courseId,
  courseName: DEFAULT_COURSE_META.courseName,
  batchName: DEFAULT_COURSE_META.batchName,
  durationFrom: DEFAULT_COURSE_META.durationFrom,
  durationTo: DEFAULT_COURSE_META.durationTo,
  rollNumber: '',
  name: '',
  fatherName: '',
  gender: '',
  category: '',
  dob: '',
  marks10: '',
  passYear10: '',
  twelfthOrDiploma: '12TH PASS',
  marks12: '',
  passYear12: '',
  gradDegree: '',
  marksGrad: '',
  passYearGrad: '',
  gradUniversity: '',
  sem1: '',
  sem2: '',
  sem3: '',
  sem4: '',
  sem5: '',
  sem6: '',
  sem7: '',
  sem8: '',
  pgDegree: '',
  passYearPg: '',
  marksPg: '',
  pgUniversity: '',
  experience: '',
  yearGaps: '',
  backlogs: '',
  mobileNo: '',
  mailId: '',
  address: '',
  landline: '',
  editAllowed: true,
};

export default function StudentProfilePage({
  userSession,
  currentBatch,
  systemConfig,
  onBack,
  onNotify,
}) {
  const isStudent = userSession.type === 'STUDENT';
  const staffCanEdit = ['HOS', 'PL', 'FACULTY', 'REGISTRAR OFFICE'].includes(userSession.type);

  const [studentsList, setStudentsList] = useState([]);
  const [selectedRoll, setSelectedRoll] = useState(isStudent ? userSession.userId : '265002038');
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // System Config: remove edit function ONLY in student view when studentProfileEditEnabled is false
  const studentEditAllowed =
    profile.editAllowed && (systemConfig ? systemConfig.studentProfileEditEnabled : true);
  const canEdit = isStudent ? studentEditAllowed : staffCanEdit;

  useEffect(() => {
    if (!isStudent) {
      studentsApi
        .list()
        .then((res) => {
          const list = res.data || [];
          setStudentsList(list);
          if (list.length > 0 && !list.some((s) => s.rollNumber === selectedRoll)) {
            setSelectedRoll(list[0].rollNumber);
          }
        })
        .catch((err) => onNotify(err.message));
    }
  }, [isStudent]);

  useEffect(() => {
    if (!selectedRoll) return;
    setLoading(true);
    studentsApi
      .getProfile(selectedRoll)
      .then((res) => {
        if (res.data) {
          setProfile({
            ...EMPTY_PROFILE,
            ...res.data,
            courseId: res.data.courseId || currentBatch?.courseId || DEFAULT_COURSE_META.courseId,
          });
        }
      })
      .catch((err) => onNotify(err.message))
      .finally(() => setLoading(false));
  }, [selectedRoll]);

  const setField = (key, value) => {
    if (!canEdit) return;
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!canEdit) {
      onNotify('Profile editing is currently disabled in Student view.');
      return;
    }
    if (!profile.mobileNo.trim() || !profile.mailId.trim() || !profile.address.trim()) {
      onNotify('Please complete all mandatory (*) contact fields.');
      return;
    }
    setSaving(true);
    try {
      const res = await studentsApi.updateProfile(profile.rollNumber, profile);
      setProfile({ ...EMPTY_PROFILE, ...res.data });
      onNotify(res.message || "Student's profile updated successfully!");
    } catch (err) {
      onNotify(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const roClass = (base) => (canEdit ? base : `${base} readonly-tone`);

  return (
    <div className="cms-page-container">
      <div className="cms-page-header">
        <CdacEmblem />
        <h1 className="cms-page-title">STUDENT&apos;S PROFILE</h1>
        <div className="cms-subtitle-note">Note : * Marked fields are mandatory.</div>
      </div>

      {isStudent && !canEdit && (
        <div
          className="glass-card"
          style={{
            padding: '12px 18px',
            marginBottom: 16,
            borderLeft: '4px solid #f59e0b',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.86rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          <Lock size={17} style={{ color: '#f59e0b', flexShrink: 0 }} />
          <span>
            Profile editing is currently disabled in Student view by System Configuration. Your profile is in read-only mode.
          </span>
        </div>
      )}

      {!isStudent && studentsList.length > 0 && (
        <div
          className="glass-card"
          style={{
            padding: '14px 20px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <label className="cms-label" htmlFor="staff-student-select">
            Select Student :
          </label>
          <select
            id="staff-student-select"
            className="cms-select"
            style={{ maxWidth: 340 }}
            value={selectedRoll}
            onChange={(e) => setSelectedRoll(e.target.value)}
          >
            {studentsList.map((s) => (
              <option key={s.rollNumber} value={s.rollNumber}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <form className="glass-card" style={{ padding: '26px 26px 28px' }} onSubmit={handleUpdate}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
            Loading student profile...
          </div>
        ) : (
          <>
            {/* Top Course & Identity Section */}
            <div
              style={{
                paddingBottom: 20,
                marginBottom: 22,
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div className="form-grid-2">
                <div className="form-field-row">
                  <label className="cms-label">COURSE_ID</label>
                  <input className="cms-input readonly-tone" value={profile.courseId} readOnly />
                </div>
                <div />
              </div>

              <div className="form-grid-2">
                <div className="form-field-row">
                  <label className="cms-label">
                    COURSE NAME<span className="req">*</span>
                  </label>
                  <input className="cms-input readonly-tone" value={profile.courseName} readOnly />
                </div>
                <div className="form-field-row">
                  <label className="cms-label">
                    BATCH NAME<span className="req">*</span>
                  </label>
                  <input className="cms-input readonly-tone" value={profile.batchName} readOnly />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-field-row">
                  <label className="cms-label">
                    DURATION FROM<span className="req">*</span>
                  </label>
                  <input className="cms-input readonly-tone" value={profile.durationFrom} readOnly />
                </div>
                <div className="form-field-row">
                  <label className="cms-label">
                    DURATION TO<span className="req">*</span>
                  </label>
                  <input className="cms-input readonly-tone" value={profile.durationTo} readOnly />
                </div>
              </div>

              <div className="form-grid-2" style={{ marginTop: 6 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="form-field-row">
                    <label className="cms-label">ROLL NUMBER</label>
                    <input className="cms-input readonly-tone" value={profile.rollNumber} readOnly />
                  </div>
                  <div className="form-field-row">
                    <label className="cms-label">NAME</label>
                    <input
                      className={roClass('cms-input')}
                      value={profile.name}
                      readOnly={!canEdit}
                      onChange={(e) => setField('name', e.target.value)}
                    />
                  </div>
                </div>
                <div />
              </div>
            </div>

            {/* Main 2-Column Academic + Contact Grid */}
            <div className="form-grid-2">
              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div className="form-field-row">
                  <label className="cms-label">
                    FATHER NAME<span className="req">*</span>
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.fatherName}
                    onChange={(e) => setField('fatherName', e.target.value)}
                    placeholder="Father's full name"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    GENDER<span className="req">*</span>
                  </label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.gender}
                    onChange={(e) => setField('gender', e.target.value)}
                  >
                    <option value="">-- Select Gender --</option>
                    <option value="MALE">MALE</option>
                    <option value="FEMALE">FEMALE</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">CATEGORY</label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.category}
                    onChange={(e) => setField('category', e.target.value)}
                  >
                    <option value="">-- Select Category --</option>
                    <option value="GENERAL">GENERAL</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="EWS">EWS</option>
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label" style={{ color: 'var(--text-danger)' }}>
                    DOB (YYYY-MM-DD)*
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.dob}
                    onChange={(e) => setField('dob', e.target.value)}
                    placeholder="YYYY-MM-DD"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    %MARKS IN 10TH<span className="req">*</span>
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.marks10}
                    onChange={(e) => setField('marks10', e.target.value)}
                    placeholder="e.g. 88.4"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    YEAR OF PASS OUT<span className="req">*</span>
                  </label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.passYear10}
                    onChange={(e) => setField('passYear10', e.target.value)}
                  >
                    <option value="">-- Year --</option>
                    {PASS_OUT_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    12TH PASS / DIPLOMA HOLDER <span className="req">*</span>
                  </label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.twelfthOrDiploma}
                    onChange={(e) => setField('twelfthOrDiploma', e.target.value)}
                  >
                    <option value="12TH PASS">12TH PASS</option>
                    <option value="DIPLOMA HOLDER">DIPLOMA HOLDER</option>
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    %MARKS IN 12TH/DIPLOMA<span className="req">*</span>
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.marks12}
                    onChange={(e) => setField('marks12', e.target.value)}
                    placeholder="e.g. 85.2"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    YEAR OF PASS OUT<span className="req">*</span>
                  </label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.passYear12}
                    onChange={(e) => setField('passYear12', e.target.value)}
                  >
                    <option value="">-- Year --</option>
                    {PASS_OUT_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    GRADUATION DEGREE WITH STREAM<span className="req">*</span>
                  </label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.gradDegree}
                    onChange={(e) => setField('gradDegree', e.target.value)}
                  >
                    <option value="">-- Select Degree --</option>
                    <option value="B.Tech / B.E. (CSE)">B.Tech / B.E. (CSE)</option>
                    <option value="B.Tech / B.E. (IT)">B.Tech / B.E. (IT)</option>
                    <option value="B.Tech / B.E. (ECE)">B.Tech / B.E. (ECE)</option>
                    <option value="B.Sc / BCA">B.Sc / BCA</option>
                    <option value="Other Engineering">Other Engineering</option>
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    %MARKS IN ENGG/GRDUATION(AGGREGATE)<span className="req">*</span>
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.marksGrad}
                    onChange={(e) => setField('marksGrad', e.target.value)}
                    placeholder="e.g. 78.5"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    YEAR OF PASS OUT<span className="req">*</span>
                  </label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.passYearGrad}
                    onChange={(e) => setField('passYearGrad', e.target.value)}
                  >
                    <option value="">-- Year --</option>
                    {PASS_OUT_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field-row align-top">
                  <label className="cms-label">
                    UNIVERSITY<span className="req">*</span>
                  </label>
                  <textarea
                    className={roClass('cms-textarea')}
                    readOnly={!canEdit}
                    value={profile.gradUniversity}
                    onChange={(e) => setField('gradUniversity', e.target.value)}
                    placeholder="University Name"
                  />
                </div>

                {['sem1', 'sem2', 'sem3'].map((semKey, i) => (
                  <div className="form-field-row" key={semKey}>
                    <label className="cms-label">
                      SEM{i + 1}(%)<span className="req">*</span>
                    </label>
                    <input
                      className={roClass('cms-input')}
                      readOnly={!canEdit}
                      value={profile[semKey]}
                      onChange={(e) => setField(semKey, e.target.value)}
                      placeholder={`SEM${i + 1} %`}
                    />
                  </div>
                ))}
              </div>

              {/* Right Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                {['sem4', 'sem5', 'sem6', 'sem7', 'sem8'].map((semKey, i) => (
                  <div className="form-field-row" key={semKey}>
                    <label className="cms-label">
                      SEM{i + 4}(%)<span className="req">*</span>
                    </label>
                    <input
                      className={roClass('cms-input')}
                      readOnly={!canEdit}
                      value={profile[semKey]}
                      onChange={(e) => setField(semKey, e.target.value)}
                      placeholder={`SEM${i + 4} %`}
                    />
                  </div>
                ))}

                <div className="form-field-row">
                  <label className="cms-label">PG DEGREE WITH STREAM</label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.pgDegree}
                    onChange={(e) => setField('pgDegree', e.target.value)}
                  >
                    <option value="">-- Optional --</option>
                    <option value="MCA">MCA</option>
                    <option value="M.Tech / M.E.">M.Tech / M.E.</option>
                    <option value="M.Sc (CS/IT)">M.Sc (CS/IT)</option>
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">YEAR OF PASS OUT</label>
                  <select
                    className={roClass('cms-select')}
                    disabled={!canEdit}
                    value={profile.passYearPg}
                    onChange={(e) => setField('passYearPg', e.target.value)}
                  >
                    <option value="">-- Year --</option>
                    {PASS_OUT_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field-row">
                  <label className="cms-label">% MARKS IN PG</label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.marksPg}
                    onChange={(e) => setField('marksPg', e.target.value)}
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">UNIVERSITY</label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.pgUniversity}
                    onChange={(e) => setField('pgUniversity', e.target.value)}
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">EXPERIENCE</label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.experience}
                    onChange={(e) => setField('experience', e.target.value)}
                    placeholder="Years / Months (if any)"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">NO OF YEAR GAPS</label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.yearGaps}
                    onChange={(e) => setField('yearGaps', e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    NO OF BACKLOGS (DURING ENGG, EVEN IF YOU HAVE CLEARED LATER)
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.backlogs}
                    onChange={(e) => setField('backlogs', e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    MOBILE No<span className="req">*</span>
                  </label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.mobileNo}
                    onChange={(e) => setField('mobileNo', e.target.value)}
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">
                    MAIL-ID<span className="req">*</span>
                  </label>
                  <input
                    type="email"
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.mailId}
                    onChange={(e) => setField('mailId', e.target.value)}
                  />
                </div>

                <div className="form-field-row align-top">
                  <label className="cms-label">
                    ADDRESS<span className="req">*</span>
                  </label>
                  <textarea
                    className={roClass('cms-textarea')}
                    readOnly={!canEdit}
                    value={profile.address}
                    onChange={(e) => setField('address', e.target.value)}
                  />
                </div>

                <div className="form-field-row">
                  <label className="cms-label">LANDLINE</label>
                  <input
                    className={roClass('cms-input')}
                    readOnly={!canEdit}
                    value={profile.landline}
                    onChange={(e) => setField('landline', e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Actions: Show | (Update if allowed) | Back */}
            <div
              style={{
                marginTop: 26,
                paddingTop: 18,
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="cms-btn cms-btn-secondary"
              >
                <Eye size={16} />
                <span>Show</span>
              </button>
              {canEdit && (
                <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                  <Save size={16} />
                  <span>{saving ? 'Updating...' : 'Update'}</span>
                </button>
              )}
              <button type="button" onClick={onBack} className="cms-btn cms-btn-secondary">
                <ArrowLeft size={16} />
                <span>Back</span>
              </button>
            </div>
          </>
        )}
      </form>

      {showPreview && (
        <div className="glass-card" style={{ marginTop: 20, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <UserCheck size={18} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Profile Summary Snapshot</h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
              fontSize: '0.86rem',
            }}
          >
            <div>
              <strong>Name:</strong> {profile.name} ({profile.rollNumber})
            </div>
            <div>
              <strong>Course:</strong> {profile.courseName} — Batch {profile.batchName}
            </div>
            <div>
              <strong>Mobile:</strong> {profile.mobileNo}
            </div>
            <div>
              <strong>Mail ID:</strong> {profile.mailId}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <strong>Address:</strong> {profile.address}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
