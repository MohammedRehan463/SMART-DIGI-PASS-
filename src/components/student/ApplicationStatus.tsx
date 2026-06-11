import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { CheckCircle, Clock, XCircle, FileText, RefreshCw } from 'lucide-react';
import { Badge } from '../ui/badge';

interface ApplicationStatusProps {
  application: any;
  onRefresh: () => void;
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-700', icon: Clock },
  admin_approved: { label: 'Admin Approved', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  sent_to_principal: { label: 'Forwarded to Principal', color: 'bg-purple-100 text-purple-700', icon: Clock },
  principal_signed: { label: 'Signed by Principal', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  stamp_added: { label: 'Stamped by Admin', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  sent_to_depot: { label: 'Forwarded to Depot', color: 'bg-purple-100 text-purple-700', icon: Clock },
  payment_requested: { label: 'Payment Requested', color: 'bg-orange-100 text-orange-700', icon: Clock },
  paid: { label: 'Payment Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  pass_ready: { label: 'Pass Ready', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  pass_downloaded: { label: 'Pass Downloaded', color: 'bg-blue-100 text-blue-700', icon: CheckCircle }
};

const statusSteps = [
  { 
    key: 'submitted', 
    label: 'Application Submitted',
    description: 'Your application has been submitted successfully'
  },
  { 
    key: 'admin_approved', 
    label: 'Admin Verified',
    description: 'Admin has verified your documents'
  },
  { 
    key: 'sent_to_principal', 
    label: 'Forwarded to Principal',
    description: 'Application sent to Principal for signature'
  },
  { 
    key: 'principal_signed', 
    label: 'Signed by Principal',
    description: 'Principal has signed your application'
  },
  { 
    key: 'stamp_added', 
    label: 'Stamped by Admin',
    description: 'Official stamp added to your application'
  },
  { 
    key: 'sent_to_depot', 
    label: 'Forwarded to Depot',
    description: 'Application sent to depot for processing'
  },
  { 
    key: 'payment_requested', 
    label: 'Payment Requested',
    description: 'Please complete the payment to proceed'
  },
  { 
    key: 'paid', 
    label: 'Payment Completed',
    description: 'Your payment has been received'
  },
  { 
    key: 'pass_ready', 
    label: 'Pass Generated',
    description: 'Your bus pass is ready for download'
  },
  {
    key: 'pass_downloaded',
    label: 'Pass Downloaded',
    description: 'You have downloaded your bus pass'
  }
];

export default function ApplicationStatus({ application, onRefresh }: ApplicationStatusProps) {
  if (!application) {
    return (
      <Card className="p-8">
        <div className="text-center">
          <FileText className="size-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-gray-900 mb-2">No Application Found</h2>
          <p className="text-gray-600">
            You haven't submitted an application yet. Go to the Apply tab to start your application.
          </p>
        </div>
      </Card>
    );
  }

  const currentStatus = statusConfig[application.status] || statusConfig.submitted;
  const StatusIcon = currentStatus.icon;
  // If status is 'pass_downloaded', mark all steps as completed
  const currentStepIndex = application.status === 'pass_downloaded'
    ? statusSteps.length - 1
    : statusSteps.findIndex(step => step.key === application.status);

  return (
    <div className="space-y-6">
      {/* Current Status Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-gray-900 mb-1">Application Status</h2>
            <p className="text-sm text-gray-600">
              Application ID: <span className="font-mono">{application.applicationId}</span>
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="size-4 mr-2" />
            Refresh
          </Button>
        </div>

        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <div className={`p-3 rounded-full ${currentStatus.color}`}>
            <StatusIcon className="size-6" />
          </div>
          <div>
            <p className="text-gray-600 text-sm">Current Status</p>
            <p className="text-gray-900">{currentStatus.label}</p>
          </div>
        </div>
      </Card>

      {/* Progress Steps */}
      <Card className="p-6">
        <h3 className="text-gray-900 mb-6">Application Progress</h3>
        <div className="space-y-4">
          {statusSteps.map((step, index) => {
            // If status is 'pass_downloaded', all steps are completed, last step is current
            // If status is 'pass_downloaded', all steps are completed, last step is current and completed
            const isDownloaded = application.status === 'pass_downloaded';
            // For last step, only mark as completed and green if downloaded
            const isLastStep = index === statusSteps.length - 1;
            const isCompleted = isDownloaded ? true : index <= currentStepIndex;
            const isCurrent = isDownloaded ? isLastStep : index === currentStepIndex;

            return (
              <div key={step.key} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div className={`size-10 rounded-full flex items-center justify-center ${
                    isCompleted && (!isLastStep || isDownloaded) ? 'bg-green-600' : 'bg-gray-300'
                  }`}>
                    {/* Show green tick for completed, including last step only if downloaded */}
                    {(isCompleted && (!isLastStep || isDownloaded)) ? (
                      <CheckCircle className="size-6 text-white" />
                    ) : (
                      <Clock className="size-6 text-white" />
                    )}
                  </div>
                  {index < statusSteps.length - 1 && (
                    <div className={`w-0.5 h-16 ${
                      isCompleted && (!isLastStep || isDownloaded) ? 'bg-green-600' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <p className={`font-semibold ${isCurrent && isDownloaded && isLastStep ? 'text-green-700' : isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-700' : 'text-gray-500'}`}> 
                    {step.label}
                  </p>
                  <p className={`text-sm mt-1 ${isCurrent && isDownloaded && isLastStep ? 'text-green-600' : isCurrent ? 'text-blue-600' : isCompleted ? 'text-gray-600' : 'text-gray-400'}`}> 
                    {step.description}
                  </p>
                  {/* Last step: show completed badge if downloaded */}
                  {isCurrent && isDownloaded && isLastStep && (
                    <Badge className="mt-2 bg-green-100 text-green-700">
                      <CheckCircle className="size-3 mr-1" />
                      Completed
                    </Badge>
                  )}
                  {/* Other steps: show completed badge if completed and not current */}
                  {isCompleted && (!isCurrent || !isDownloaded || !isLastStep) && (
                    <Badge className="mt-2 bg-green-100 text-green-700">
                      <CheckCircle className="size-3 mr-1" />
                      Completed
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

        {/* Payment Notice */}
        {application.status === 'payment_requested' && (
          <Card className="p-6 bg-orange-50 border-orange-200">
            <div className="flex items-start gap-4">
              <div className="bg-orange-100 p-3 rounded-full">
                <Clock className="size-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-orange-900 mb-1">Payment Required</h3>
                <p className="text-orange-700 mb-4">
                  Your application has been approved. Please complete the payment to generate your bus pass.
                </p>
                <p className="text-orange-900">
                  Amount: ₹{application.payment.amount}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Pass Ready Notice */}
        {application.status === 'pass_ready' && (
          <Card className="p-6 bg-green-50 border-green-200">
            <div className="flex items-start gap-4">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="size-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-green-900 mb-1">Pass Ready for Download</h3>
                <p className="text-green-700">
                  Your bus pass has been generated and is ready to download. Go to the Download tab to get your pass.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    );
}
