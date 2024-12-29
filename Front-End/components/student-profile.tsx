import React, { useState } from 'react';
import { User, Star, Lock, Home, Search, Calendar, ArrowLeft, History, LineChart, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import * as Dialog from '@radix-ui/react-dialog';

interface Profile {
  id: number;
  name: string;
  email?: string;
  year: string;
  rating: number;
  description?: string;
  isLocked: boolean;
  feedback?: string;
}

interface ProfileDetailViewProps {
  profile: Profile;
  onBack: () => void;
  onRate: (rating: number, feedback?: string) => void;
}

const RatingModal = ({ isOpen, onClose, onRate }: { 
  isOpen: boolean; 
  onClose: () => void;
  onRate: (rating: number, feedback?: string) => void;
}) => {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showError, setShowError] = useState(false);

  const handleRatingSubmit = () => {
    if (selectedRating === 0) return;

    if (selectedRating <= 2 && !feedback.trim()) {
      setShowError(true);
      return;
    }

    onRate(selectedRating, feedback);
    handleClose();
  };

  const handleClose = () => {
    setSelectedRating(0);
    setHoveredRating(0);
    setFeedback('');
    setShowError(false);
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-6 w-[95vw] max-w-md">
          <div className="flex justify-between items-center mb-4">
            <Dialog.Title className="text-xl font-bold">Rate this Tutor</Dialog.Title>
            <Dialog.Close asChild>
              <button className="rounded-full p-2 hover:bg-gray-100">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex flex-col items-center gap-4 py-4">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  className="p-2"
                  onMouseEnter={() => setHoveredRating(rating)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setSelectedRating(rating)}
                >
                  <Star
                    className={`w-8 h-8 ${
                      rating <= (hoveredRating || selectedRating)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-center text-gray-600">
              {hoveredRating ? `Rate ${hoveredRating} out of 5` : 'Select your rating'}
            </p>

            {selectedRating > 0 && selectedRating <= 2 && (
              <div className="w-full space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                  <h3 className="text-sm font-medium text-yellow-800">Low Rating Feedback Required</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Please provide feedback about your experience to help the tutor improve.
                  </p>
                </div>
                <textarea
                  placeholder="Please explain why you're giving this rating..."
                  value={feedback}
                  onChange={(e) => {
                    setFeedback(e.target.value);
                    setShowError(false);
                  }}
                  className={`w-full h-24 px-3 py-2 rounded-md border ${
                    showError ? 'border-red-500' : 'border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                {showError && (
                  <p className="text-red-500 text-sm">
                    Feedback is required for ratings of 2 stars or below
                  </p>
                )}
              </div>
            )}

            <Button 
              className="w-full bg-blue-600 text-white hover:bg-blue-700"
              onClick={handleRatingSubmit}
              disabled={selectedRating === 0}
            >
              Submit Rating
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

const ProfileDetailView: React.FC<ProfileDetailViewProps> = ({ profile, onBack, onRate }) => {
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-200 p-4">
      <div className="bg-blue-600 p-4 rounded-b-lg shadow-md mb-4">
        <div className="flex justify-between items-center px-4">
          <Button variant="ghost" onClick={onBack} className="text-white">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">History</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-white">
              <Home className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white">
              <History className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white">
              <LineChart className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white">
              <User className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <Card className="max-w-2xl mx-auto bg-white rounded-lg overflow-hidden mb-4">
        <CardContent className="p-4">
          <div className="text-sm font-medium mb-3">{profile.year}</div>
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mb-2">
                <User className="w-12 h-12 text-white" />
              </div>
              <div className="text-green-700 font-medium">{profile.name}</div>
              <div className="text-sm text-gray-600">{profile.email}</div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-5 h-5 ${star <= profile.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
                <span className="font-medium ml-2">{profile.rating}</span>
              </div>
              <div className="flex gap-2">
                <Button 
                  className="bg-yellow-200 hover:bg-yellow-300 text-yellow-800"
                  onClick={() => setIsRatingModalOpen(true)}
                >
                  Rate
                </Button>
                <Button className="bg-green-200 hover:bg-green-300 text-green-800">
                  Contact
                </Button>
              </div>
            </div>
          </div>
          
          {profile.feedback && (
            <div className="mt-4 p-3 bg-gray-50 rounded-md">
              <p className="text-sm font-medium text-gray-600">Rating Feedback:</p>
              <p className="text-sm text-gray-700 mt-1">{profile.feedback}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <RatingModal 
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        onRate={onRate}
      />

      <div className="max-w-2xl mx-auto space-y-4">
        <Card className="bg-white rounded-lg p-4">
          <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
            History Item 1
          </div>
        </Card>
        <Card className="bg-white rounded-lg p-4">
          <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
            History Item 2
          </div>
        </Card>
      </div>
    </div>
  );
};

const ProfileListView: React.FC<{ 
  students: Profile[];
  onSelectProfile: (profile: Profile) => void;
}> = ({ students, onSelectProfile }) => (
  <div className="min-h-screen bg-slate-200 p-4">
    <div className="bg-blue-600 p-4 rounded-b-lg shadow-md mb-4">
      <div className="flex justify-between items-center px-4">
        <div className="flex-1">
          <div className="w-40 h-8 bg-white rounded flex items-center justify-center text-blue-600 font-bold">
            TutorBridge
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="text-white">
            <Home className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white">
            <History className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white">
            <LineChart className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white">
            <User className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>

    {/* <div className="flex gap-2 justify-center mb-6"> */}
      {/* <Button variant="secondary" className="flex items-center gap-2 px-8"> */}
        {/* <Search className="w-4 h-4" /> */}
        {/* Search */}
      {/* </Button> */}
      {/* <Button variant="secondary" className="flex items-center gap-2 px-8"> */}
        {/* <Calendar className="w-4 h-4" /> */}
        {/* My Calendar */}
      {/* </Button> */}
    {/* </div> */}

    <div className="max-w-2xl mx-auto space-y-4">
      {students.map((student) => (
        <Card 
          key={student.id} 
          className="bg-white rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onSelectProfile(student)}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="text-sm font-medium mb-3">{student.year}</div>
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center mb-1">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <span className="text-sm">{student.name}</span>
                  </div>
                  <div className="flex-1">
                    {student.description && (
                      <div className="bg-gray-100 rounded-md p-2 text-sm mb-3">
                        {student.description}
                        <button className="text-blue-500 ml-1">view more</button>
                      </div>
                    )}
                    <button className="w-full py-2 px-4 bg-green-200 hover:bg-green-300 text-green-800 rounded-md transition-colors">
                      Contact
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="font-medium">{student.rating}</span>
                {student.isLocked && (
                  <div className="ml-2">
                    <Lock className="w-5 h-5 text-pink-500" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

const StudentProfile = () => {
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [students, setStudents] = useState<Profile[]>([
    {
      id: 1,
      name: 'Roger Marcus',
      email: 'demo@example.invalid',
      year: 'Tutor:Computer Science',
      rating: 4,
      description: 'I am passionate about civil engineering, I have excelled in my 1st and 2nd year...',
      isLocked: false
    },
    {
      id: 2,
      name: 'Hamza Yunus',
      email: 'demo@example.invalid',
      year: 'Tutor',
      rating: 5.0,
      description: 'Test TEST test ...',
      isLocked: true
    },
    {
      id: 3,
      name: 'Emma Thompson',
      email: 'demo@example.invalid',
      year: 'Tutor',
      rating: 4.7,
      description: 'Specialized in thermodynamics and reaction kinetics. Passionate about helping others understand complex concepts.',
      isLocked: false
    },
    {
      id: 4,
      name: 'James Wilson',
      email: 'demo@example.invalid',
      year: 'Tutor:Mathematics',
      rating: 4.9,
      description: 'Mathematics specialist with 5+ years of tutoring experience. Expert in calculus and linear algebra.',
      isLocked: false
    },
    {
      id: 5,
      name: 'Sarah Chen',
      email: 'demo@example.invalid',
      year: 'Tutor:Physics',
      rating: 4.8,
      description: 'PhD candidate specializing in quantum mechanics. Experienced in teaching both fundamentals and advanced concepts.',
      isLocked: false
    },
    {
      id: 6,
      name: 'David Park',
      email: 'demo@example.invalid',
      year: 'Tutor:Biology',
      rating: 4.6,
      description: 'Molecular biology researcher with a passion for teaching. Specialized in genetics and cellular biology.',
      isLocked: true
    }
  ]);

  const handleRating = (profile: Profile, rating: number, feedback?: string) => {
    setStudents(prevStudents => 
      prevStudents.map(student => 
        student.id === profile.id 
          ? { ...student, rating, feedback }
          : student
      )
    );
  };

  return selectedProfile ? (
    <ProfileDetailView
      profile={selectedProfile}
      onBack={() => setSelectedProfile(null)}
      onRate={(rating, feedback) => {
        handleRating(selectedProfile, rating, feedback);
        setSelectedProfile(null);
      }}
    />
  ) : (
    <ProfileListView
      students={students}
      onSelectProfile={setSelectedProfile}
    />
  );
};

export default StudentProfile;