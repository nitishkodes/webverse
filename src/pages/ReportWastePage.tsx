import { useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { AppShell } from '../components/AppShell';
import { ResilientImage } from '../components/ResilientImage';
import { useRouter } from '../lib/router';
import { getInitials, IMAGES, useEcoTrack, type WasteStatus, type WasteType } from '../lib/store';

interface PhotoPreview {
  id: string;
  src: string;
  alt: string;
}

const WASTE_TYPE_LABELS: Record<WasteType, string> = {
  wet: 'Wet',
  dry: 'Dry',
  plastic: 'Plastic',
  'e-waste': 'E-Waste',
  hazardous: 'Hazardous',
};

const STATUS_BADGE_STYLES: Record<WasteStatus, string> = {
  Reported: 'bg-surface text-on-surface-muted border-outline',
  Assigned: 'bg-surface text-accent border-outline-active',
  Collected: 'bg-primary text-on-primary border-outline-active',
};

export function ReportWastePage() {
  const { navigate } = useRouter();
  const { state, logout, addWasteReport, cycleWasteStatus } = useEcoTrack();

  const [wasteType, setWasteType] = useState<WasteType>('plastic');
  const [description, setDescription] = useState(
    'Two full commercial bins of sorted HDPE and PET containers ready for dock pickup.'
  );
  const [address, setAddress] = useState('420 Harrison St · Loading Dock B');
  const [coordinates, setCoordinates] = useState('37.786° N, 122.393° W');
  const [zoneLabel, setZoneLabel] = useState('DOCK B');
  const [photos, setPhotos] = useState<PhotoPreview[]>([
    {
      id: 'p-1',
      src: IMAGES.wastePlasticThumb,
      alt: 'Sorted plastic containers in bin',
    },
    {
      id: 'p-2',
      src: IMAGES.wasteEwasteThumb,
      alt: 'E-waste collection crate',
    },
  ]);
  const [locating, setLocating] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitBanner, setSubmitBanner] = useState('');

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [
            ...prev,
            {
              id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              src: reader.result as string,
              alt: file.name,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleUseCurrentLocation = () => {
    setLocating(true);
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(3);
          const lng = Math.abs(pos.coords.longitude).toFixed(3);
          const ns = pos.coords.latitude >= 0 ? 'N' : 'S';
          const ew = pos.coords.longitude >= 0 ? 'E' : 'W';
          setCoordinates(`${Math.abs(Number(lat)).toFixed(3)}° ${ns}, ${lng}° ${ew}`);
          setAddress(`420 Harrison St · ${state.user.unitNumber} Pickup Bay`);
          setZoneLabel(state.user.unitNumber);
          setLocating(false);
        },
        () => {
          setCoordinates('37.786° N, 122.393° W');
          setAddress(`420 Harrison St · ${state.user.buildingName} Bay`);
          setZoneLabel('BAY A');
          setLocating(false);
        },
        { timeout: 4000 }
      );
    } else {
      setCoordinates('37.786° N, 122.393° W');
      setLocating(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !address.trim()) {
      setFormError('Please provide both a waste description and pickup location.');
      return;
    }
    setFormError('');
    addWasteReport({
      wasteType,
      wasteTypeLabel: WASTE_TYPE_LABELS[wasteType],
      description: description.trim(),
      address: address.trim(),
      coordinates,
      zoneLabel,
      thumbnail: photos[0]?.src || IMAGES.wastePlasticThumb,
    });
    setSubmitBanner(`Waste report submitted for ${WASTE_TYPE_LABELS[wasteType]}.`);
    window.setTimeout(() => setSubmitBanner(''), 3000);
  };

  return (
    <AppShell
      activeRoute="/report-waste"
      buildingLabel={`${state.user.buildingName} · ${state.user.unitNumber}`}
      userName={state.user.fullName}
      userInitials={getInitials(state.user.fullName)}
      lastUpdated={`Last updated: ${state.lastUpdated}`}
      onLogout={() => {
        logout();
        navigate('/login');
      }}
    >
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-accent">
            Waste Management
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Report Waste
          </h1>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
          Last updated: {state.lastUpdated}
        </span>
      </section>

      {/* Two-Column Workspace: Form Card + My Reports List */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-xl items-start">
        {/* Waste Report Form Card */}
        <div className="xl:col-span-7 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-outline">
            <h2 className="font-headline text-title-md text-on-surface">
              New Waste Report
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Classify the waste stream, attach photo evidence, and pin the pickup location.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
            {/* Waste Type Dropdown */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="waste-type"
                className="font-label text-label-sm uppercase text-on-surface"
              >
                Waste Type
              </label>
              <select
                id="waste-type"
                name="waste-type"
                value={wasteType}
                onChange={(e) => setWasteType(e.target.value as WasteType)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
              >
                <option value="wet">Wet (Organics &amp; Food)</option>
                <option value="dry">Dry (Paper &amp; Cardboard)</option>
                <option value="plastic">Plastic (Containers &amp; Film)</option>
                <option value="e-waste">E-Waste (Electronics &amp; Cables)</option>
                <option value="hazardous">Hazardous (Batteries &amp; Solvents)</option>
              </select>
            </div>

            {/* Description Textarea */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="waste-description"
                className="font-label text-label-sm uppercase text-on-surface"
              >
                Description
              </label>
              <textarea
                id="waste-description"
                name="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe volume, bin condition, or handling notes..."
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
              />
            </div>

            {/* Square Drag-and-Drop Image Upload Area + Preview Thumbnails */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase text-on-surface">
                Photo Evidence
              </span>
              <label
                htmlFor="waste-images"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`w-full bg-surface border border-dashed rounded-none p-gutter-lg flex flex-col items-center justify-center gap-gutter-sm text-center cursor-pointer transition-colors duration-state-change ease-state-change ${
                  dragActive ? 'border-outline-active bg-surface-elevated' : 'border-outline hover:border-outline-active'
                }`}
              >
                <svg
                  aria-hidden="true"
                  className="w-6 h-6 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                >
                  <path d="M12 16V4M7 9L12 4L17 9M4 20H20" />
                </svg>
                <span className="font-body text-body-md text-on-surface">
                  Drag and drop images here, or click to select
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted">
                  JPG, PNG · MAX 10 MB
                </span>
                <input
                  id="waste-images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {/* Preview Thumbnails */}
              {photos.length > 0 && (
                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                  {photos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className={`relative w-20 h-20 border bg-surface rounded-none overflow-hidden ${
                        index === 0 ? 'border-outline-active' : 'border-outline'
                      }`}
                    >
                      <ResilientImage
                        src={photo.src}
                        alt={photo.alt}
                        className="w-full h-full object-cover rounded-none block"
                        fallbackLabel="PHOTO"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${photo.alt}`}
                        onClick={() =>
                          setPhotos((prev) => prev.filter((item) => item.id !== photo.id))
                        }
                        className="absolute top-0 right-0 w-5 h-5 bg-surface text-on-surface border-l border-b border-outline flex items-center justify-center hover:text-accent"
                      >
                        <svg
                          aria-hidden="true"
                          className="w-3 h-3"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="square"
                        >
                          <path d="M6 6L18 18M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Location Section */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <label
                  htmlFor="waste-address"
                  className="font-label text-label-sm uppercase text-on-surface"
                >
                  Location
                </label>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="inline-flex items-center justify-center gap-gutter-xs bg-transparent text-on-surface border border-outline rounded-none px-gutter-md py-gutter-xs font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:border-outline-active hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <svg
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-primary"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  >
                    <rect x="6" y="6" width="12" height="12" />
                    <path d="M12 2V6M12 18V22M2 12H6M18 12H22" />
                  </svg>
                  <span>{locating ? 'Locating...' : 'Use my current location'}</span>
                </button>
              </div>

              <input
                id="waste-address"
                name="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-surface text-on-surface border border-outline rounded-none px-gutter-md py-gutter-sm font-body text-body-md placeholder:text-on-surface-muted transition-colors duration-state-change ease-state-change focus:outline-none focus:border-outline-active focus:ring-0"
              />

              {/* Map Preview with Square Green Pin */}
              <div className="relative border border-outline rounded-none bg-surface overflow-hidden">
                <ResilientImage
                  src={IMAGES.wasteMapDark}
                  alt={`Dark street grid map showing waste pickup pin at ${address}`}
                  className="w-full h-44 object-cover rounded-none block"
                  fallbackLabel="PICKUP GRID MAP"
                />
                {/* Square Green Pin */}
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                >
                  <div className="w-5 h-5 bg-primary border-2 border-on-primary rounded-none" />
                  <div className="w-0.5 h-3 bg-primary" />
                </div>
                <div className="px-gutter-md py-gutter-xs bg-surface-card/90 border-t border-outline flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-accent tabular-nums">
                    PIN · {coordinates}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">
                    {zoneLabel}
                  </span>
                </div>
              </div>
            </div>

            {formError && (
              <p className="border border-error bg-surface px-gutter-sm py-gutter-xs rounded-none font-label text-label-sm text-error">
                {formError}
              </p>
            )}

            {submitBanner && (
              <p className="border border-outline-active bg-surface px-gutter-sm py-gutter-xs rounded-none font-mono text-mono-sm text-accent">
                {submitBanner}
              </p>
            )}

            {/* Submit Report Button */}
            <div className="pt-gutter-sm">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center bg-primary text-on-primary border border-outline-active rounded-none px-gutter-lg py-gutter-sm font-label text-label-lg uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>

        {/* My Reports List */}
        <div className="xl:col-span-5 bg-surface-card/90 border border-outline rounded-none p-gutter-xl flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-md text-on-surface">
                My Reports
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                {state.wasteReports.length} active records
              </span>
            </div>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Last updated: 21:00
            </span>
          </header>

          <ul className="divide-y divide-outline">
            {state.wasteReports.map((report) => (
              <li key={report.id} className="py-gutter-md flex items-start gap-gutter-md">
                <ResilientImage
                  src={report.thumbnail}
                  alt={`${report.wasteTypeLabel} report thumbnail`}
                  className="w-14 h-14 object-cover border border-outline rounded-none shrink-0"
                  fallbackLabel={report.wasteTypeLabel}
                />
                <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-body text-body-md text-on-surface truncate">
                      {report.title}
                    </span>
                    <button
                      type="button"
                      title="Click to update pickup status"
                      onClick={() => cycleWasteStatus(report.id)}
                      className={`shrink-0 border rounded-none px-gutter-sm py-gutter-xs font-label text-label-sm uppercase transition-colors duration-state-change hover:border-outline-active ${
                        STATUS_BADGE_STYLES[report.status]
                      }`}
                    >
                      {report.status}
                    </button>
                  </div>
                  <span className="font-body text-body-md text-on-surface-muted truncate">
                    {report.address.split('·')[0].trim()} · {report.buildingName}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {report.timestamp}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
