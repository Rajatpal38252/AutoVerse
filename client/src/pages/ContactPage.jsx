import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { contactAPI } from '../services/api';
import { getApiErrorMessage } from '../utils/formatters';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    try {
      await contactAPI.submit(values);
      setSubmitted(true);
      reset();
      toast.success('Message sent successfully!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold">Contact AutoVerse</h1>
        <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
          Have feedback, catalog suggestions, or evaluation queries? Messages are stored securely in
          MongoDB.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="surface-card p-6">
            <Mail className="h-5 w-5 text-[#2563EB] dark:text-[#38BDF8] mb-2" />
            <h2 className="font-heading font-semibold">Project Inquiries</h2>
            <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
              Submit the contact form and our administrators can review your message inside the
              protected admin console.
            </p>
          </div>
          <div className="surface-card p-6">
            <MapPin className="h-5 w-5 text-[#2563EB] dark:text-[#38BDF8] mb-2" />
            <h2 className="font-heading font-semibold">Academic Project</h2>
            <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1">
              Full Stack Development (MERN Stack) Training Evaluation Submission.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 surface-card p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="h-12 w-12 text-[#22C55E] mx-auto mb-3" />
              <h2 className="font-heading text-xl font-bold">Message Received</h2>
              <p className="text-sm text-slate-500 dark:text-[#94A3B8] mt-1 mb-6">
                Thank you for reaching out. Your inquiry has been recorded.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="btn-secondary"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-medium mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    className="input-field"
                    placeholder="Full name"
                    {...register('name', {
                      required: 'Name is required',
                      minLength: { value: 2, message: 'At least 2 characters' },
                    })}
                  />
                  {errors.name && (
                    <p className="text-xs text-[#EF4444] mt-1">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs font-medium mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    className="input-field"
                    placeholder="you@example.com"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
                    })}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#EF4444] mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="c-subject" className="block text-xs font-medium mb-1.5">
                  Subject
                </label>
                <input
                  id="c-subject"
                  type="text"
                  className="input-field"
                  placeholder="How can we help?"
                  {...register('subject', {
                    required: 'Subject is required',
                    minLength: { value: 3, message: 'At least 3 characters' },
                  })}
                />
                {errors.subject && (
                  <p className="text-xs text-[#EF4444] mt-1">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="c-message" className="block text-xs font-medium mb-1.5">
                  Message
                </label>
                <textarea
                  id="c-message"
                  rows={5}
                  className="input-field resize-none"
                  placeholder="Write your message..."
                  {...register('message', {
                    required: 'Message is required',
                    minLength: { value: 10, message: 'At least 10 characters' },
                  })}
                />
                {errors.message && (
                  <p className="text-xs text-[#EF4444] mt-1">{errors.message.message}</p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                <Send className="h-4 w-4" />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
